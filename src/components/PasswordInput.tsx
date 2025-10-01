import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

interface PasswordInputProps {
    label?: string;
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
    helperText?: string;
    error?: string;
}

const PasswordInput: React.FC<PasswordInputProps> = ({
    label,
    value,
    onChangeText,
    placeholder = "********",
    helperText,
    error,
}) => {
    const { theme } = useTheme();
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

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
        inputContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: theme.backgroundCard,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: error ? theme.feedbackAlert : theme.borderColor,
            paddingHorizontal: 16,
        },
        input: {
            flex: 1,
            paddingVertical: 14,
            fontSize: 16,
            color: theme.textPrimary,
        },
        toggleButton: {
            padding: 8,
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
            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={theme.textSecondary}
                    secureTextEntry={!isPasswordVisible}
                    autoCapitalize="none"
                />
                <TouchableOpacity
                    style={styles.toggleButton}
                    onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                >
                    <Ionicons
                        name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
                        size={24}
                        color={theme.textSecondary}
                    />
                </TouchableOpacity>
            </View>
            {error ? (
                <Text style={styles.errorText}>{error}</Text>
            ) : helperText ? (
                <Text style={styles.helperText}>{helperText}</Text>
            ) : null}
        </View>
    );
};

export default PasswordInput;


