import { View, TouchableOpacity, StyleSheet, Text, FlatList, ActivityIndicator, Pressable } from 'react-native';
import { useState, useRef } from "react";
import { apipost } from '@/utils/requests';
import GrayscaleDrawingCanvas from '@/components/drawing-canvas';
import RadioGroup from '@/components/custom-radio';
import {Colors} from '@/constants/colors';

const GRID_SIZE = 28; // 28x28 = 784 pixels

export default function PredictionForm () {
    const [predictions, setPredictions] = useState(null);
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [paths, setPaths] = useState<string[]>([]);
    const [currentPath, setCurrentPath] = useState<string>('');
    const pixelGrid = useRef<number[]>(new Array(GRID_SIZE * GRID_SIZE).fill(0));
    const RadioOptions = [
        {label: 'Basic', value: 'basic', description: 'A simple neural network model for recognizing numbers only'},
        {label: 'Advanced', value: 'advanced', description: 'A convolutional neural network model trained on EMNIST dataset for recognizing both numbers and letters'},
    ]
    const [selectedOption, setSelectedOption] = useState("basic")

    const handlePredict = async () => {
        setError(null);
        setPredictions(null);
        setIsLoading(true);
        // onGetPixels([...pixelGrid.current]); // Array of 784 0s and 1s
        const pixels = pixelGrid.current;
        // Flat array of 768 values (0 or 1), row-major: index = row * COLS + col
        if (paths.length > 0) {
            const endpoint = selectedOption === 'basic' ? 'basic-predict' : 'advance-predict'
            const response = await apipost(endpoint, {pixel_info: pixels});
            if (response?.data?.res)
                setPredictions(response?.data?.res);
            else
                setError(response?.data?.error)
        } else {
            setError("Input is required")
        }
        setIsLoading(false);
        // if (onChange) onChange(data);
    };

    const getProbabilityColor = (percentage: number) => {
        let color = null;
        switch (true) {
        case (percentage > 80):
            color = Colors.light.success;
            break;
        case (percentage > 60):
            color = Colors.light.info;
            break;
        case (percentage > 50):
            color = Colors.light.warning;
            break;
        case (percentage > 40):
            color = Colors.light.error;
            break;
        default:
            color = Colors.light.error;
            break;
        }
        return color;
    }
    const handleClear = () => {
        setError(null)
        setPredictions(null)
        setPaths([]);
        setCurrentPath('');
        pixelGrid.current.fill(0);
    };
    return (
        <View style={styles.container}>
        <View style={styles.predictionForm}>
            <View style={styles.formHeader}>
                <Text style={styles.heading}>Alphanumeric Handwriting Recognition</Text>
            </View>
            <View style={styles.formBody}>
            <View>
                <Text style={styles.heading}>Draw an Alphanumeric character(Number or Letter):</Text>
                <GrayscaleDrawingCanvas
                    paths={paths}
                    setPaths={setPaths}
                    currentPath={currentPath}
                    setCurrentPath={setCurrentPath}
                    pixelGrid={pixelGrid}
                />  
            </View>
            <View> 
                <Text style={styles.heading}>Choose the recognition model:</Text>
                <RadioGroup options={RadioOptions} selectedValue={selectedOption} onChange={setSelectedOption}/>
                { error ? (<View style={{...styles.responseView, ...styles.errorView}}>
                    <Text style={styles.errorView}>{error}</Text>
                </View>) : null}
            </View>
            <View style={styles.buttonsView}>
                {
                isLoading ? <ActivityIndicator></ActivityIndicator> : (<TouchableOpacity style={{...styles.buttonStyle, backgroundColor: Colors.light.primary}} onPress={handlePredict} >
                    <Text style={styles.buttonText}>Predict</Text>
                </TouchableOpacity>)
                }
                <TouchableOpacity style={{...styles.buttonStyle, backgroundColor: Colors.light.secondary}} onPress={handleClear} >
                <Text style={styles.buttonText}>Clear</Text>
                </TouchableOpacity>
            </View>
            </View>
            <View style={styles.responseView}>
                {predictions ? (
                <>
                    <Text style={styles.heading}>Top matches and their probabilities are: </Text>
                    <View style={styles.table}>
                    <View style={styles.tableRow}>
                    <Text style={{fontWeight: "bold"}}>Character</Text>
                    <Text style={{fontWeight: "bold"}}>Probability</Text>
                    </View>
                    <FlatList data={predictions} renderItem={({item}) => (
                    <View style={styles.tableRow}>
                        <Text style={styles.predictedCharacter}>{item.character}</Text>
                        <Text style={{...styles.badge, backgroundColor: getProbabilityColor(Number(item.probability.split('%')[0]))}}>{item.probability}</Text>
                    </View>
                    )}
                    />
                    </View>
                </>
                ) : null}
            </View>
        </View>
        </View>
    )
};

const styles = StyleSheet.create({
    container: { margin: 20, alignItems: 'center', justifyContent: 'center', flex: 1, gap: 20 },
    predictionForm: { width: '100%', maxWidth: 600, alignItems: 'center', gap: 20, padding: 20, borderWidth: 1, borderColor: Colors.light.border, borderRadius: 12 },
    formHeader: { width: '100%', alignItems: 'center', justifyContent: 'center', gap: 10 },
    formBody: {gap: 20, backgroundColor: '' },
    responseView: {
        marginTop: 10,
    },
    heading: { fontSize: 16, fontWeight: '600', color: Colors.light.text, marginBottom: 12 },
    errorView: {
        backgroundColor: Colors.light.error,
        fontSize: 12,
        color: Colors.light.white,
        fontWeight: 'bold',
        padding: '3px',
        borderRadius: '12px'
    },
    badge: {
        borderRadius: '12px',
        padding: '6px',
        color: Colors.light.white,
        fontWeight: 'bold'
    },
    predictedCharacter: {
        fontWeight: 'bold',
        borderRadius: '12px',
        backgroundColor: Colors.light.primary,
        color: Colors.light.white,
        padding: '6px',
    },
    buttonsView: { flexDirection: 'row', justifyContent: 'flex-end', gap: 20, marginTop: 20 },
    buttonStyle: {
        padding: '10px',
        borderRadius: '12px',
    },
    buttonText: {
        color: Colors.light.white,
        fontWeight: 'bold',
        fontSize: 16,
        letterSpacing: 1,
    },
    table: {
        marginTop: 10,
        borderRightWidth: 1,
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderBottomWidth: 1,
        borderColor: Colors.light.border,
        borderStyle: 'solid',
        borderRadius: '12px'
    },
    tableRow: {
        display: "flex", 
        flexDirection: "row", 
        justifyContent: "space-between", 
        columnGap: '30px',
        borderBottomWidth: 1,
        borderColor: Colors.light.border,
        borderStyle: 'solid',
        paddingHorizontal: '10px',
        paddingVertical: '5px',
        // borderRadius: '12px'
    },
});