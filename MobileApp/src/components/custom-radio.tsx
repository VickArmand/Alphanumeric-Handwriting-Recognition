import { Pressable, StyleSheet } from "react-native";

type RadioOption = {
    label: string,
    value: string,
    description: string
};

type RadioGroupProps = {
    options: RadioOption,
    selectedValue: string,
    onChange:(value: string) => void
};

export default function RadioGroup({options, selectedValue, onChange}: RadioGroupProps) {
    return (
        <Pressable>
        </Pressable>
    );
}

const styles = StyleSheet.create({

});