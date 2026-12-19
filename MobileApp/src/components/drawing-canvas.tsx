import React, { useState, useRef } from 'react';
import { View, StyleSheet, PanResponder } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const CANVAS_SIZE = 280;
const GRID_SIZE = 28; // 28x28 = 784 pixels
const SCALE = CANVAS_SIZE / GRID_SIZE; // 10px per grid cell

type DrawingCanvasProps = {
  paths: string[],
  setPaths: React.Dispatch<React.SetStateAction<string[]>>,
  currentPath: string,
  setCurrentPath: React.Dispatch<React.SetStateAction<string>>,
  pixelGrid: React.MutableRefObject<number[]>,
};

export default function GrayscaleDrawingCanvas({
  paths,
  setPaths,
  currentPath,
  setCurrentPath,
  pixelGrid,
}: DrawingCanvasProps) {
  // Stores 784 integer values between 0 (black) and 255 (white)
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  // Paints a soft circular brush (0-255) onto the 28x28 grid
  const stampGrid = (canvasX: number, canvasY: number) => {
    const gx = canvasX / SCALE;
    const gy = canvasY / SCALE;
    const radius = 1.5; // Thick enough to match MNIST/EMNIST stroke width

    const minX = Math.max(0, Math.floor(gx - radius));
    const maxX = Math.min(GRID_SIZE - 1, Math.ceil(gx + radius));
    const minY = Math.max(0, Math.floor(gy - radius));
    const maxY = Math.min(GRID_SIZE - 1, Math.ceil(gy + radius));

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dist = Math.hypot(x - gx, y - gy);
        if (dist <= radius) {
          // Smooth falloff: 255 in the core, fading smoothly toward 0 at the edge
          const normalized = Math.max(0, 1 - dist / (radius + 0.25));
          const intensity = Math.round(255 * normalized);
          const idx = y * GRID_SIZE + x;
          pixelGrid.current[idx] = Math.max(pixelGrid.current[idx], intensity);
        }
      }
    }
  };

  // Interpolates points between fast touch events so strokes never break
  const drawSegment = (x1: number, y1: number, x2: number, y2: number) => {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(1, Math.ceil(dist / 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      stampGrid(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t);
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        lastPoint.current = { x: locationX, y: locationY };
        stampGrid(locationX, locationY);
        setCurrentPath(`M${locationX.toFixed(1)},${locationY.toFixed(1)}`);
      },
      onPanResponderMove: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        if (lastPoint.current) {
          drawSegment(lastPoint.current.x, lastPoint.current.y, locationX, locationY);
        }
        lastPoint.current = { x: locationX, y: locationY };
        setCurrentPath((prev) => `${prev} L${locationX.toFixed(1)},${locationY.toFixed(1)}`);
      },
      onPanResponderRelease: () => {
        lastPoint.current = null;
        setCurrentPath((prev) => {
          if (prev) setPaths((all) => [...all, prev]);
          return '';
        });
      },
    })
  ).current;

  return (
      <View style={styles.canvas} {...panResponder.panHandlers}>
        <Svg height={CANVAS_SIZE} width={CANVAS_SIZE}>
          {paths.map((d, index) => (
            <Path
              key={index}
              d={d}
              stroke="white"
              strokeWidth={24}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
          {currentPath ? (
            <Path
              d={currentPath}
              stroke="white"
              strokeWidth={24}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : null}
        </Svg>
      </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    width: CANVAS_SIZE,
    height: CANVAS_SIZE,
    backgroundColor: 'black',
  },
});
