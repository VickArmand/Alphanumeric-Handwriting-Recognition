
import React, { useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

import {
  Canvas,
  Fill,
  Path,
  Skia,
} from "react-native-skia";

import {
  Gesture,
  GestureDetector,
} from "react-native-gesture-handler";

import { apipost } from "@/utils/requests";

const SIZE = 768;
const DEFAULT_BRUSH = 24;

type Point = {
  x: number;
  y: number;
};

type Stroke = Point[];

type Props = {
  onMaskExport?: (mask: Uint8Array) => void;
};

// One byte per pixel: 0 = white, 1 = black.
function createMask() {
  return new Uint8Array(SIZE * SIZE);
}

// Paint a circular brush into the binary image.
function paintDot(
  mask: Uint8Array,
  cx: number,
  cy: number,
  radius: number
) {
  const r = Math.ceil(radius);
  const radiusSquared = radius * radius;

  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy > radiusSquared) {
        continue;
      }

      const x = cx + dx;
      const y = cy + dy;

      if (x < 0 || x >= SIZE || y < 0 || y >= SIZE) {
        continue;
      }

      mask[y * SIZE + x] = 1;
    }
  }
}

// Rasterize a continuous line, avoiding gaps between touch events.
function paintLine(
  mask: Uint8Array,
  from: Point,
  to: Point,
  radius: number
) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;

  const steps = Math.max(
    Math.abs(dx),
    Math.abs(dy),
    1
  );

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;

    paintDot(
      mask,
      Math.round(from.x + dx * t),
      Math.round(from.y + dy * t),
      radius
    );
  }
}

export default function MLDrawingCanvas({
  onMaskExport,
}: Props) {
  const maskRef = useRef<Uint8Array>(createMask());

  const lastPoint = useRef<Point | null>(null);

  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [canvasSize, setCanvasSize] = useState({
    width: 1,
    height: 1,
  });

  const [brushSize, setBrushSize] = useState(DEFAULT_BRUSH);

  // Convert display coordinates to model coordinates.
  const toModelPoint = (
    x: number,
    y: number
  ): Point => ({
    x: Math.max(
      0,
      Math.min(
        SIZE - 1,
        Math.round((x / canvasSize.width) * SIZE)
      )
    ),
    y: Math.max(
      0,
      Math.min(
        SIZE - 1,
        Math.round((y / canvasSize.height) * SIZE)
      )
    ),
  });

  const paths = useMemo(() => {
    return strokes.map((stroke) => {
      const path = Skia.PathBuilder.Make();

      if (stroke.length > 0) {
        path.moveTo(stroke[0].x, stroke[0].y);

        for (let i = 1; i < stroke.length; i++) {
          path.lineTo(
            stroke[i].x,
            stroke[i].y
          );
        }
      }

      return path;
    });
  }, [strokes]);

  const gesture = useMemo(() => {
    return Gesture.Pan()
      .runOnJS(true)
      .minDistance(0)

      .onBegin((event) => {
        const point = toModelPoint(event.x, event.y);

        lastPoint.current = point;

        paintDot(
          maskRef.current,
          point.x,
          point.y,
          brushSize / 2
        );

        setStrokes((previous) => [
          ...previous,
          [{ x: event.x, y: event.y }],
        ]);
      })

      .onUpdate((event) => {
        const current = toModelPoint(
          event.x,
          event.y
        );

        const previous = lastPoint.current;

        if (previous) {
          paintLine(
            maskRef.current,
            previous,
            current,
            brushSize / 2
          );
        }

        lastPoint.current = current;

        setStrokes((previous) => {
          const next = [...previous];

          const currentStroke = [
            ...next[next.length - 1],
            { x: event.x, y: event.y },
          ];

          next[next.length - 1] = currentStroke;

          return next;
        });
      })

      .onFinalize(() => {
        lastPoint.current = null;
      });
  }, [canvasSize, brushSize]);

  const clearCanvas = () => {
    maskRef.current.fill(0);
    lastPoint.current = null;
    setStrokes([]);
  };
  
  function prepareMLInput(mask: Uint8Array) {
    const tensor = new Float32Array(mask.length);
    for(let i=0; i < mask.length; i++)
      tensor[i] = mask[i]
    return tensor
  }

  const exportMask = () => {
    // Copy so future drawing doesn't modify exported data.
    const output = maskRef.current.slice();

    onMaskExport?.(output);

    console.log("Binary image:", {
      width: SIZE,
      height: SIZE,
      channels: 1,
      length: output.length,
      foregroundPixels: output.reduce(
        (sum, value) => sum + value,
        0
      ),
      current: maskRef
    });
    const tensor = new Float32Array(maskRef.current.length);
    for(let i=0; i < maskRef.current.length; i++)
      tensor[i] = maskRef.current[i]
    console.log(tensor)

    apipost("predict", {pixel_data: tensor})
  };

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <Text style={styles.title}>
          ML Drawing Canvas
        </Text>

        <Text>
          {SIZE} × {SIZE}
        </Text>
      </View>

      <GestureDetector gesture={gesture}>
        <View
          style={styles.canvasContainer}
          onLayout={(event) => {
            const { width, height } =
              event.nativeEvent.layout;

            setCanvasSize({ width, height });
          }}
        >
          <Canvas style={StyleSheet.absoluteFill}>
            <Fill color="white" />

            {paths.map((path, index) => (
              <Path
                key={index}
                path={path}
                color="black"
                style="stroke"
                strokeWidth={
                  (brushSize *
                    Math.min(
                      canvasSize.width,
                      canvasSize.height
                    )) / SIZE
                }
                strokeCap="round"
                strokeJoin="round"
              />
            ))}
          </Canvas>
        </View>
      </GestureDetector>

      <View style={styles.toolbar}>
        <Pressable
          style={styles.button}
          onPress={() =>
            setBrushSize((size) =>
              Math.max(2, size - 4)
            )
          }
        >
          <Text>Brush −</Text>
        </Pressable>

        <Text>Brush: {brushSize}px</Text>

        <Pressable
          style={styles.button}
          onPress={() =>
            setBrushSize((size) =>
              Math.min(100, size + 4)
            )
          }
        >
          <Text>Brush +</Text>
        </Pressable>
      </View>

      <View style={styles.toolbar}>
        <Pressable
          style={styles.button}
          onPress={clearCanvas}
        >
          <Text>Clear</Text>
        </Pressable>

        <Pressable
          style={styles.exportButton}
          onPress={exportMask}
        >
          <Text style={{ color: "white" }}>
            Export ML Data
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12,
    gap: 12,
  },
  canvasContainer: {
    flex: 1,
    minHeight: 300,
    aspectRatio: 1,
    alignSelf: "center",
    width: "100%",
    maxWidth: 600,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#cccccc",
    overflow: "hidden",
  },
  toolbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontWeight: "bold",
    fontSize: 16,
  },
  button: {
    padding: 12,
    backgroundColor: "#eeeeee",
    borderRadius: 8,
  },
  exportButton: {
    padding: 12,
    backgroundColor: "#2563eb",
    borderRadius: 8,
  },
});
