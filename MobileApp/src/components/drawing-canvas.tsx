import React, { useState, useRef } from 'react';
import { View, Button, StyleSheet, PanResponder, Text, FlatList } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { apipost } from '@/utils/requests';

const CANVAS_SIZE = 280;
const GRID_SIZE = 28; // 28x28 = 784 pixels
const SCALE = CANVAS_SIZE / GRID_SIZE; // 10px per grid cell

type Props = {
  onGetPixels?: (pixelData: number[]) => void;
};

export default function GrayscaleDrawingCanvas({
  onGetPixels = (pixels) => console.log('Grayscale pixels (0-255):', pixels),
}: Props) {
  const [paths, setPaths] = useState<string[]>([]);
  const [currentPath, setCurrentPath] = useState<string>('');
  const [predictions, setPredictions] = useState(null);
  const [error, setError] = useState("");
  // Stores 784 integer values between 0 (black) and 255 (white)
  const pixelGrid = useRef<number[]>(new Array(GRID_SIZE * GRID_SIZE).fill(0));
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

  const handlePredict = async () => {
    setError("")
    setPredictions(null)
    // onGetPixels([...pixelGrid.current]); // Array of 784 0s and 1s
    const pixels = pixelGrid.current;
    // Flat array of 768 values (0 or 1), row-major: index = row * COLS + col
    if (paths.length > 0) {
      const response = await apipost("advance-predict", {pixel_info: pixels});
      if (response?.data?.res)
        setPredictions(response?.data?.res);
      else
        setError(response?.data?.error)
    } else {
      setError("Input is required")
    }
    // if (onChange) onChange(data);
  };

  const handleClear = () => {
    setError("")
    setPredictions(null)
    setPaths([]);
    setCurrentPath('');
    pixelGrid.current.fill(0);
  };

  return (
    <View style={styles.container}>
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
      <View style={{...styles.responseView, ...styles.errorView}}>
        { error ? <Text style={styles.errorView}>{error}</Text> : null}
      </View>
      <View style={styles.buttons}>
        <Button title="Clear" onPress={handleClear} />
        <Button title="Predict" onPress={handlePredict} />
      </View>
      <View style={styles.responseView}>
        {predictions ? (
          <>
            <Text>Top matches and their probabilities are: </Text>
            <View style={{...styles.tableData, marginTop: 10}}>
              <Text style={{fontWeight: "bold"}}>Character</Text>
              <Text style={{fontWeight: "bold"}}>Probability</Text>
            </View>
            <FlatList data={predictions} renderItem={({item}) => (
              <View style={styles.tableData}>
                <Text>{item.character}</Text>
                <Text>{item.probability}</Text>
              </View>
            )}
            />
          </>
          ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  canvas: {
    width: CANVAS_SIZE,
    height: CANVAS_SIZE,
    backgroundColor: 'black',
  },
  responseView: {
    marginTop: 10,
  },
  errorView: {
    backgroundColor: 'red',
    fontSize: 12,
    color: 'white',
  },
  buttons: { flexDirection: 'row', gap: 20, marginTop: 20 },
  tableData: {display: "flex", flexDirection: "row", justifyContent: "space-between"}
});
