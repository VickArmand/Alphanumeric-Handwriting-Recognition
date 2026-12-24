import {Stack} from "expo-router";
import {Colors} from "@/constants/colors";

export default function RootLayout() {
  return (
    <Stack screenOptions={{
      headerStyle: {backgroundColor: Colors.light.background},
      headerTintColor: Colors.light.text,
      contentStyle: {backgroundColor: Colors.light.background},
    }}>
      <Stack.Screen name="index" options={{title: "Home"}} />
      <Stack.Screen name="prediction_page" options={{title: "Prediction"}} />
      <Stack.Screen name="model_metrics" options={{title: "Model Metrics"}} />
    </Stack>
  );
}