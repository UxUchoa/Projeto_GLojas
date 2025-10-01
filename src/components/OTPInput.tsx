import React, { useRef, useState } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface OTPInputProps {
    length?: number;
    value: string;
    onChange: (otp: string) => void;
}

const OTPInput: React.FC<OTPInputProps> = ({ length = 6, value, onChange }) => {
    const { theme } = useTheme();
    const inputRefs = useRef<Array<TextInput | null>>([]);
    const [otp, setOtp] = useState<string[]>(new Array(length).fill(''));

    const handleChange = (text: string, index: number) => {
        // Permite apenas números
        if (text && !/^\d+$/.test(text)) return;

        const newOtp = [...otp];
        newOtp[index] = text;
        setOtp(newOtp);

        // Atualiza o valor completo
        const otpString = newOtp.join('');
        onChange(otpString);

        // Move para o próximo campo se houver texto
        if (text && index < length - 1) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyPress = (e: any, index: number) => {
        // Move para o campo anterior ao pressionar backspace
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const styles = StyleSheet.create({
        container: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            gap: 8,
        },
        input: {
            flex: 1,
            height: 56,
            borderWidth: 2,
            borderColor: otp[0] ? theme.actionPrimary : theme.borderColor,
            borderRadius: 12,
            textAlign: 'center',
            fontSize: 24,
            fontWeight: 'bold',
            color: theme.textPrimary,
            backgroundColor: theme.backgroundCard,
        },
        inputFocused: {
            borderColor: theme.actionPrimary,
            backgroundColor: theme.backgroundPrimary,
        },
    });

    return (
        <View style={styles.container}>
            {Array.from({ length }).map((_, index) => (
                <TextInput
                    key={index}
                    ref={(ref) => (inputRefs.current[index] = ref)}
                    style={styles.input}
                    value={otp[index]}
                    onChangeText={(text) => handleChange(text, index)}
                    onKeyPress={(e) => handleKeyPress(e, index)}
                    keyboardType="number-pad"
                    maxLength={1}
                    selectTextOnFocus
                />
            ))}
        </View>
    );
};

export default OTPInput;


