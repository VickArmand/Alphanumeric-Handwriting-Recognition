import "@expo/metro-runtime";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { Styles } from "@/constants/styles";
import {useRouter} from "expo-router";

const styles = StyleSheet.create(Styles);

export default function HomeScreen() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <View>
          <Text>Welcome to the Alphanumeric Handwriting Recognition App</Text>
      </View>
      <View>
        <Pressable style={styles.button} onPress={() => router.push("/model_metrics")}>
              <Text style={styles.buttonText}>Go to Model Metrics Page</Text>
          </Pressable>
          <Pressable style={styles.button} onPress={() => router.push("/prediction_page")}>
              <Text style={styles.buttonText}>Go to Prediction Page</Text>
          </Pressable>
      </View>
    </View>
  );
}