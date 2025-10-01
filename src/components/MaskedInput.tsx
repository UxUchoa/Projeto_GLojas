import React from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import {
    maskPhone,
    maskCNPJ,
    maskCPF,
    maskCEP,
    maskMoney,
    unmaskPhone,
    unmaskCNPJ,
    unmaskCPF,
    unmaskCEP,
    unmaskMoney,
} from '../utils/masks';

type MaskType = 'phone' | 'cnpj' | 'cpf' | 'cep' | 'money' | 'none';

interface MaskedInputProps extends Omit<TextInputProps, 'value' | 'onChangeText'> {
    label?: string;
    value: string;
    onChangeText: (masked: string, unmasked: string) => void;
    maskType: MaskType;
    error?: string;
    helperText?: string;
}

const MaskedInput: React.FC<MaskedInputProps> = ({
    label,
    value,
    onChangeText,
    maskType,
    error,
    helperText,
    ...textInputProps
}) => {
    const { theme } = useTheme();

    const applyMask = (text: string): string => {
        switch (maskType) {
            case 'phone':
                return maskPhone(text);
            case 'cnpj':
                return maskCNPJ(text);
            case 'cpf':
                return maskCPF(text);
            case 'cep':
                return maskCEP(text);
            case 'money':
                return maskMoney(text);
            default:
                return text;
        }
    };

    const removeMask = (text: string): string => {
        switch (maskType) {
            case 'phone':
                return unmaskPhone(text);
            case 'cnpj':
                return unmaskCNPJ(text);
            case 'cpf':
                return unmaskCPF(text);
            case 'cep':
                return unmaskCEP(text);
            case 'money':
                return unmaskMoney(text).toString();
            default:
                return text;
        }
    };

    const getKeyboardType = (): TextInputProps['keyboardType'] => {
        switch (maskType) {
            case 'phone':
            case 'cnpj':
            case 'cpf':
            case 'cep':
                return 'numeric';
            case 'money':
                return 'numeric';
            default:
                return textInputProps.keyboardType || 'default';
        }
    };

    const handleChangeText = (text: string) => {
        const masked = applyMask(text);
        const unmasked = removeMask(text);
        onChangeText(masked, unmasked);
    };

    const styles = StyleSheet.create({
        container: {
            marginBottom: 16,
        },
        label: {
            fontSize: 16,
            fontWeight: '500',
            color: theme.textPrimary,
            marginBottom: 8,
        },
        inputContainer: {
            backgroundColor: theme.backgroundInput,
            borderRadius: 12,
            borderWidth: 1.5,
            borderColor: error ? theme.feedbackAlert : theme.borderColor,
        },
        inputContainerFocused: {
            borderColor: theme.actionPrimary,
        },
        input: {
            paddingHorizontal: 16,
            paddingVertical: 14,
            fontSize: 16,
            color: theme.textPrimary,
        },
        errorText: {
            fontSize: 14,
            color: theme.feedbackAlert,
            marginTop: 6,
            marginLeft: 4,
        },
        helperText: {
            fontSize: 12,
            color: theme.textSecondary,
            marginTop: 6,
            marginLeft: 4,
        },
    });

    const [isFocused, setIsFocused] = React.useState(false);

    return (
        <View style={styles.container}>
            {label && <Text style={styles.label}>{label}</Text>}
            <View style={[styles.inputContainer, isFocused && styles.inputContainerFocused]}>
                <TextInput
                    style={styles.input}
                    value={value}
                    onChangeText={handleChangeText}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    placeholderTextColor={theme.textSecondary}
                    keyboardType={getKeyboardType()}
                    {...textInputProps}
                />
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
            {!error && helperText && <Text style={styles.helperText}>{helperText}</Text>}
        </View>
    );
};

export default MaskedInput;




