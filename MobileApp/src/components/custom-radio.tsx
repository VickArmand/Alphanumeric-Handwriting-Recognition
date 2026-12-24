import { View, Pressable, StyleSheet, Text } from "react-native";
import { useState } from "react";
import { Colors } from "@/constants/colors";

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
                    style={[styles.radioOption, {borderColor: selectedValue === option.value ? Colors.light.primary : Colors.light.border}]}
                    onPress={() => onChange(option.value)}
                    onHoverIn={() => setHoveredOption(option)}
                    onHoverOut={() => setHoveredOption(null)}
                    >
                    <View style={[styles.radioIcon, {backgroundColor: selectedValue === option.value ? Colors.light.primary : Colors.light.transparent}]}></View>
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
    radioIcon: {width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: Colors.light.primary},
    radioOption: {flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderRadius: 5, padding: 5, position: 'relative'},
    radioOptionText: {fontSize: 14, fontWeight: 'bold', color: Colors.light.primary},
    radioOptionSelected: {backgroundColor: Colors.light.primary, color: Colors.light.white, fontWeight: 'bold', paddingHorizontal: 5, paddingVertical: 3, borderRadius: 5},
    radioOptionDescription: {fontSize: 12, color: Colors.light.black, borderWidth: 1, borderColor: Colors.light.border, borderRadius: 5, padding: 5, backgroundColor: Colors.light.lightGray, position: 'absolute', marginBottom: 50, marginLeft: 50, zIndex: 1, overflow: 'hidden', width: 200, textAlign: 'justify', wordWrap: 'break-word'},
});