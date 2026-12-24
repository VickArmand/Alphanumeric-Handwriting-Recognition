import {StyleSheet, View, Text} from "react-native";
import {Colors} from "@/constants/colors";
import {useState, useEffect} from "react";
import { apipost } from "@/utils/requests";
// import {} from 'react-native-gifted-charts';

export default function HomeScreen() {
    const [modelMetrics, setModelMetrics] = useState(null);
    const getModelMetrics = async () => {
        try {
            const response = await apipost('/metrics', {});
            setModelMetrics(response.data.metrics);
        } catch (error) {
            console.error('Error fetching model metrics:', error);
        }
    };

    useEffect(() => {
        getModelMetrics();
    }, []);

    return (
        <View style={styles.container}>
            <View>
                <Text>Model Metrics</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.light.background,
        margin: 20,
    },
});