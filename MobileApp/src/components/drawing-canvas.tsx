import React, { useRef, useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  PanResponder,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

const COLORS = ['#1a1a1a', '#2563eb', '#dc2626', '#16a34a', '#d97706'];
const SIZES = [3, 6, 12];

// Turn a list of points into a smooth SVG path (quadratic curves through midpoints)
const toPath = (pts) => {
  if (pts.length === 0) return '';
  if (pts.length === 1) {
    const { x, y } = pts[0];
    return `M${x} ${y} L${x} ${y}`; // renders as a dot thanks to round linecaps
  }
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) / 2;
    const my = (pts[i].y + pts[i + 1].y) / 2;
    d += ` Q${pts[i].x} ${pts[i].y} ${mx} ${my}`;
  }
  const last = pts[pts.length - 1];
  return `${d} L${last.x} ${last.y}`;
};

export default function DrawingCanvasSvg({ backgroundColor = '#ffffff' }) {
  const [strokes, setStrokes] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [currentPath, setCurrentPath] = useState('');

  const [color, setColor] = useState(COLORS[0]);
  const [size, setSize] = useState(SIZES[1]);
  const [erasing, setErasing] = useState(false);

  // Refs let PanResponder (created once) always read the latest values
  const pointsRef = useRef([]);
  const colorRef = useRef(color);
  const sizeRef = useRef(size);
  const erasingRef = useRef(erasing);
  colorRef.current = color;
  sizeRef.current = size;
  erasingRef.current = erasing;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false, // keep drawing even inside a ScrollView

        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          pointsRef.current = [{ x: locationX, y: locationY }];
          setCurrentPath(toPath(pointsRef.current));
        },

        onPanResponderMove: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          pointsRef.current.push({ x: locationX, y: locationY });
          setCurrentPath(toPath(pointsRef.current));
        },

        onPanResponderRelease: () => {
          const stroke = {
            id: Date.now() + Math.random(),
            d: toPath(pointsRef.current),
            color: erasingRef.current ? backgroundColor : colorRef.current,
            width: erasingRef.current ? sizeRef.current * 3 : sizeRef.current,
          };
          setStrokes((prev) => [...prev, stroke]);
          setRedoStack([]); // a new stroke invalidates the redo history
          pointsRef.current = [];
          setCurrentPath('');
        },
      }),
    [backgroundColor]
  );

  const undo = () => {
    if (!strokes.length) return;
    setRedoStack((r) => [...r, strokes[strokes.length - 1]]);
    setStrokes((s) => s.slice(0, -1));
  };

  const redo = () => {
    if (!redoStack.length) return;
    setStrokes((s) => [...s, redoStack[redoStack.length - 1]]);
    setRedoStack((r) => r.slice(0, -1));
  };

  const clear = () => {
    setStrokes([]);
    setRedoStack([]);
    setCurrentPath('');
  };

  const activeColor = erasing ? backgroundColor : color;
  const activeWidth = erasing ? size * 3 : size;

  return (
    <View style={styles.container}>
      {/* Toolbar */}
      <View style={styles.toolbar}>
        <View style={styles.row}>
          {COLORS.map((c) => (
            <TouchableOpacity
              key={c}
              onPress={() => {
                setColor(c);
                setErasing(false);
              }}
              style={[
                styles.swatch,
                { backgroundColor: c },
                !erasing && color === c && styles.swatchActive,
              ]}
              accessibilityLabel={`Pen color ${c}`}
            />
          ))}
          <TouchableOpacity
            onPress={() => setErasing(true)}
            style={[styles.chip, erasing && styles.chipActive]}
          >
            <Text style={[styles.chipText, erasing && styles.chipTextActive]}>
              Eraser
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.row}>
          {SIZES.map((s) => (
            <TouchableOpacity
              key={s}
              onPress={() => setSize(s)}
              style={[styles.sizeBtn, size === s && styles.sizeBtnActive]}
              accessibilityLabel={`Brush size ${s}`}
            >
              <View
                style={{
                  width: s + 4,
                  height: s + 4,
                  borderRadius: (s + 4) / 2,
                  backgroundColor: '#1a1a1a',
                }}
              />
            </TouchableOpacity>
          ))}

          <View style={styles.spacer} />

          <TouchableOpacity
            onPress={undo}
            disabled={!strokes.length}
            style={[styles.chip, !strokes.length && styles.disabled]}
          >
            <Text style={styles.chipText}>Undo</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={redo}
            disabled={!redoStack.length}
            style={[styles.chip, !redoStack.length && styles.disabled]}
          >
            <Text style={styles.chipText}>Redo</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={clear}
            disabled={!strokes.length}
            style={[styles.chip, !strokes.length && styles.disabled]}
          >
            <Text style={styles.chipText}>Clear</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Drawing surface: touches are captured by this View, so locationX/Y
          are always relative to the canvas (Svg ignores touches). */}
      <View
        style={[styles.canvas, { backgroundColor }]}
        {...panResponder.panHandlers}
      >
        <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
          {strokes.map((s) => (
            <Path
              key={s.id}
              d={s.d}
              stroke={s.color}
              strokeWidth={s.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ))}
          {currentPath ? (
            <Path
              d={currentPath}
              stroke={activeColor}
              strokeWidth={activeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ) : null}
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f4f5' },
  toolbar: { padding: 12, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  spacer: { flex: 1 },
  swatch: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  swatchActive: { borderColor: '#fff', elevation: 3, shadowOpacity: 0.3, shadowRadius: 3 },
  sizeBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e4e4e7',
  },
  sizeBtnActive: { backgroundColor: '#c7d2fe' },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#e4e4e7',
  },
  chipActive: { backgroundColor: '#1a1a1a' },
  chipText: { fontSize: 14, color: '#1a1a1a' },
  chipTextActive: { color: '#fff' },
  disabled: { opacity: 0.4 },
  canvas: {
    flex: 1,
    margin: 12,
    marginTop: 0,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#d4d4d8',
  },
});
