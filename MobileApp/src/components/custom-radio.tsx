import { View, Pressable, StyleSheet, Text } from "react-native";
import { useState } from "react";

type RadioOption = {
    label: string,
    value: string,
    description: string
};

type RadioGroupProps = {
    options: RadioOption[],
    selectedValue: string,
    onChange:(value: string) => void
};

export default function RadioGroup({options, selectedValue, onChange}: RadioGroupProps) {
    const [hoveredOption, setHoveredOption] = useState(null);
    const showRadioOptionDescription = (option: RadioOption) => {
        return (
            <Text style={styles.radioOptionDescription}>
                {option.description}
            </Text>
        );
    };
    return (
        <View style={styles.radioGroup}>
            { options.map((option) => 
                (<Pressable key={option.value}
                    style={[styles.radioOption, {borderColor: selectedValue === option.value ? 'blue' : 'black'}]}
                    onPress={() => onChange(option.value)}
                    onHoverIn={() => setHoveredOption(option)}
                    onHoverOut={() => setHoveredOption(null)}
                    >
                    <View style={[styles.radioIcon, {backgroundColor: selectedValue === option.value ? 'blue' : 'transparent'}]}></View>
                    <Text style={[styles.radioOptionText, selectedValue === option.value ? styles.radioOptionSelected : {}]}>
                        {option.label}
                    </Text>
                    {hoveredOption && hoveredOption.value === option.value ? showRadioOptionDescription(option) : null}
                </Pressable>))
            }
        </View>
    );
}

const styles = StyleSheet.create({
    radioGroup: {flexDirection: 'row', alignItems: 'flex-start', gap: 10},
    radioIcon: {width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: 'blue'},
    radioOption: {flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: 5, padding: 5, position: 'relative'},
    radioOptionText: {fontSize: 14, fontWeight: 'bold', color: 'blue'},
    radioOptionSelected: {backgroundColor: 'blue', color: 'white', fontWeight: 'bold', paddingHorizontal: 5, paddingVertical: 3, borderRadius: 5},
    radioOptionDescription: {fontSize: 12, color: 'black', borderWidth: 1, borderColor: 'gray', borderRadius: 5, padding: 5, backgroundColor: '#f0f0f0', position: 'absolute', marginBottom: 50, marginLeft: 50, zIndex: 1, overflow: 'hidden', width: 200, textAlign: 'justify', wordWrap: 'break-word'},
});