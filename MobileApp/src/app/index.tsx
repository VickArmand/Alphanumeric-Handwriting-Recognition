import "@expo/metro-runtime";
import { useState, useEffect } from "react";
import { View, ActivityIndicator, Text } from "react-native";

export default function HomeScreen() {
  const [DrawingCanvas, setDrawingCanvas] = useState(null);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadCanvas() {
      try {

        // Import the component only after Skia is ready.
        const module = await import(
          "@/components/drawing-canvas"
        );

        if (!cancelled) {
          setDrawingCanvas(() => module.default);
        }
      } catch (err) {
        console.error("Skia initialization failed:", err);

        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load Skia"
          );
        }
      }
    }

    loadCanvas();

    return () => {
      cancelled = true;
    };
  }, []);
  if (error) {
    return <Text>Skia error: {error}</Text>;
  }

  if (!DrawingCanvas) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
        <Text>Loading drawing canvas...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <DrawingCanvas
        onGetPixels={(pixels) => console.log(pixels)}
      />
    </View>
  );
}