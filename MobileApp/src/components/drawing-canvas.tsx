import { apipost } from '@/utils/requests';
import React, { useRef, useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  PanResponder,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';

// 32 x 24 = 768 pixels. Change COLS/ROWS if you need a different shape
// (e.g. 24 x 32 for portrait). COLS * ROWS must equal your target count.
const COLS = 28;
const ROWS = 28;
const TOTAL = COLS * ROWS;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } =
  Dimensions.get('window');

const CELL = Math.floor(
  Math.min(
    (SCREEN_WIDTH - 32) / COLS,
    (SCREEN_HEIGHT * 0.55) / ROWS
  )
);

const WIDTH = CELL * COLS;
const HEIGHT = CELL * ROWS;

// A single cell. Memoized so only changed cells re-render while drawing.
const Cell = React.memo(({ on }) => (
  <View style={[styles.cell, on ? styles.cellOn : styles.cellOff]} />
));

// Bresenham line: fills every cell between two points so fast strokes leave no gaps.
function line(x0, y0, x1, y1, plot) {
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  while (true) {
    plot(x0, y0);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      x0 += sx;
    }
    if (e2 < dx) {
      err += dx;
      y0 += sy;
    }
  }
}

export default function PixelCanvas({ onChange }) {
  // pixelsRef is the source of truth (avoids stale closures in PanResponder);
  // `pixels` state is a copy used only to trigger rendering.
  const pixelsRef = useRef(new Array(TOTAL).fill(0));
  const [pixels, setPixels] = useState(pixelsRef.current);
  const [erase, setErase] = useState(false);
  const [predictedValue, setPredictedValue] = useState(null);
  const eraseRef = useRef(false);
  const lastCell = useRef(null);

  const toCell = (x, y) => ({
    cx: Math.min(COLS - 1, Math.max(0, Math.floor(x / CELL))),
    cy: Math.min(ROWS - 1, Math.max(0, Math.floor(y / CELL))),
  });

  const paintTo = useCallback((x, y) => {
    const { cx, cy } = toCell(x, y);
    const value = eraseRef.current ? 0 : 1;
    const from = lastCell.current || { cx, cy };
    let changed = false;

    line(from.cx, from.cy, cx, cy, (px, py) => {
      const i = py * COLS + px;
      if (pixelsRef.current[i] !== value) {
        pixelsRef.current[i] = value;
        changed = true;
      }
    });

    lastCell.current = { cx, cy };
    if (changed) setPixels(pixelsRef.current.slice());
  }, []);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (e) => {
          lastCell.current = null;
          paintTo(e.nativeEvent.locationX, e.nativeEvent.locationY);
        },
        onPanResponderMove: (e) => {
          paintTo(e.nativeEvent.locationX, e.nativeEvent.locationY);
        },
        onPanResponderRelease: () => {
          lastCell.current = null;
          if (onChange) onChange(pixelsRef.current.slice());
        },
      }),
    [paintTo, onChange]
  );

  const clear = () => {
    pixelsRef.current = new Array(TOTAL).fill(0);
    setPixels(pixelsRef.current);
    if (onChange) onChange(pixelsRef.current.slice());
  };
  
  function prepareMLInput(mask: Uint8Array) {
    const tensor = new Float32Array(mask.length);
    for(let i=0; i < mask.length; i++)
      tensor[i] = mask[i]
    return tensor
  }

  const toggleErase = () => {
    eraseRef.current = !eraseRef.current;
    setErase(eraseRef.current);
  };

  const submitData = () => {
    // Flat array of 768 values (0 or 1), row-major: index = row * COLS + col
    const activePixels = pixels.reduce((a, b) => a + b, 0);
    const data = pixelsRef.current.slice();
    if (activePixels > 0) {
      const response = apipost("predict", {pixel_info: data});
      setPredictedValue(response?.data?.res);
    }
    // if (onChange) onChange(data);
  };

  return (
    <View style={styles.container}>
      {/* Touch target. Cells have pointerEvents="none" so locationX/Y are
          always relative to this container, not to an individual cell. */}
      <View
        style={[styles.canvas, { width: WIDTH, height: HEIGHT }]}
        {...panResponder.panHandlers}
      >
        <View pointerEvents="none" style={styles.grid}>
          {pixels.map((v, i) => (
            <Cell key={i} on={v === 1} />
          ))}
        </View>
      </View>

      <View style={styles.row}>
        <TouchableOpacity style={styles.btn} onPress={toggleErase}>
          <Text style={styles.btnText}>{erase ? 'Mode: Erase' : 'Mode: Draw'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btn} onPress={clear}>
          <Text style={styles.btnText}>Clear</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btn} onPress={submitData}>
          <Text style={styles.btnText}>Get data</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.info}>
        {pixels.reduce((a, b) => a + b, 0)} / {TOTAL} pixels on
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', padding: 16 },
  canvas: { borderWidth: 1, borderColor: '#888', backgroundColor: '#fff' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', width: WIDTH, height: HEIGHT },
  cell: { width: CELL, height: CELL },
  cellOn: { backgroundColor: '#000' },
  cellOff: { backgroundColor: '#fff' },
  row: { flexDirection: 'row', marginTop: 16 },
  btn: {
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  btnText: { color: '#fff', fontWeight: '600' },
  info: { marginTop: 12, color: '#555' },
});
