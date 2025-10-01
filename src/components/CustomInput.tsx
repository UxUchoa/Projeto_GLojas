import React from 'react';
import { View, TextInput, StyleSheet, Text, TextInputProps } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface CustomInputProps extends TextInputProps {
    label?: string;
    error?: string;
    helperText?: string;
}

const CustomInput: React.FC<CustomInputProps> = ({
    label,
    error,
    helperText,
    ...textInputProps
}) => {
    const { theme } = useTheme();

    const styles = StyleSheet.create({
        container: {
            marginBottom: 16,
        },
        label: {
            fontSize: 14,
            fontWeight: '600',
            color: theme.textPrimary,
            marginBottom: 8,
        },
        input: {
            backgroundColor: theme.backgroundCard,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: error ? theme.feedbackAlert : theme.borderColor,
            paddingHorizontal: 16,
            paddingVertical: 14,
            fontSize: 16,
            color: theme.textPrimary,
        },
        helperText: {
            fontSize: 12,
            color: theme.textSecondary,
            marginTop: 6,
            marginLeft: 4,
        },
        errorText: {
            fontSize: 12,
            color: theme.feedbackAlert,
            marginTop: 6,
            marginLeft: 4,
        },
    });

    return (
        <View style={styles.container}>
            {label && <Text style={styles.label}>{label}</Text>}
            <TextInput
                style={styles.input}
                placeholderTextColor={theme.textSecondary}
                {...textInputProps}
            />
            {error ? (
                <Text style={styles.errorText}>{error}</Text>
            ) : helperText ? (
                <Text style={styles.helperText}>{helperText}</Text>
            ) : null}
        </View>
    );
};

export default CustomInput;


