import "@expo/metro-runtime";
import { View } from "react-native";
import PredictionForm from "./predictionpage";
export default function HomeScreen() {
  return (
    <View style={{ flex: 1 }}>
      <PredictionForm/>
    </View>
  );
}