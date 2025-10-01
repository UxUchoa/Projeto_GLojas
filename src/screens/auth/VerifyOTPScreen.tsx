import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert,
    SafeAreaView,
    ScrollView,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { authApi } from '../../utils/api';
import OTPInput from '../../components/OTPInput';

const VerifyOTPScreen: React.FC = () => {
    const route = useRoute();
    const navigation = useNavigation();
    const { theme } = useTheme();

    // @ts-ignore
    const { email } = route.params || {};

    const [otpCode, setOtpCode] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [timer, setTimer] = useState(120); // 2 minutos
    const [canResend, setCanResend] = useState(false);

    // Timer de contagem regressiva
    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
            return () => clearInterval(interval);
        } else {
            setCanResend(true);
        }
    }, [timer]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handleVerify = async () => {
        if (otpCode.length !== 6) {
            Alert.alert('Código Incompleto', 'Por favor, digite o código de 6 dígitos.');
            return;
        }

        setIsLoading(true);
        try {
            await authApi.verifyEmail(email, otpCode);

            Alert.alert(
                '✅ Email Verificado!',
                'Sua conta foi verificada com sucesso!',
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            // @ts-ignore
                            navigation.navigate('Login');
                        },
                    },
                ]
            );
        } catch (error: any) {
            let errorMessage = 'Código inválido ou expirado. Tente novamente.';

            // Extrair mensagem do erro
            if (error?.message?.includes('API Error')) {
                const match = error.message.match(/{"detail":"([^"]+)"}/);
                if (match) {
                    errorMessage = match[1];
                }
            } else if (error?.message) {
                errorMessage = error.message;
            }

            // Mostrar erro visual
            Alert.alert(
                '❌ Erro na Verificação',
                errorMessage,
                [{ text: 'Tentar Novamente', style: 'default' }],
                { cancelable: false }
            );
            setOtpCode(''); // Limpa o código
        } finally {
            setIsLoading(false);
        }
    };

    const handleResend = async () => {
        if (!canResend) return;

        try {
            await authApi.resendOTP(email);

            Alert.alert('Código Reenviado', 'Um novo código foi enviado para seu email.');

            // Reinicia o timer
            setTimer(120);
            setCanResend(false);
            setOtpCode('');
        } catch (error: any) {
            let errorMessage = 'Não foi possível reenviar o código. Tente novamente.';

            if (error?.message?.includes('API Error')) {
                const match = error.message.match(/{"detail":"([^"]+)"}/);
                if (match) {
                    errorMessage = match[1];
                }
            } else if (error?.message) {
                errorMessage = error.message;
            }

            Alert.alert(
                '⚠️ Erro ao Reenviar',
                errorMessage,
                [{ text: 'OK', style: 'default' }],
                { cancelable: false }
            );
        }
    };

    const styles = StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: theme.backgroundPrimary,
        },
        scrollView: {
            flex: 1,
        },
        scrollContent: {
            flexGrow: 1,
            paddingHorizontal: 24,
            paddingTop: 60,
            paddingBottom: 40,
        },
        illustrationContainer: {
            alignItems: 'center',
            marginBottom: 40,
        },
        illustration: {
            width: 120,
            height: 120,
            borderRadius: 60,
            backgroundColor: theme.actionPrimary + '20',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 24,
        },
        illustrationText: {
            fontSize: 60,
        },
        heading: {
            fontSize: 28,
            fontWeight: 'bold',
            color: theme.textPrimary,
            textAlign: 'center',
            marginBottom: 12,
        },
        instructionText: {
            fontSize: 16,
            color: theme.textSecondary,
            textAlign: 'center',
            marginBottom: 8,
        },
        emailText: {
            fontSize: 16,
            color: theme.actionPrimary,
            fontWeight: '600',
            textAlign: 'center',
        },
        otpContainer: {
            marginVertical: 40,
        },
        timerContainer: {
            alignItems: 'center',
            marginBottom: 16,
        },
        timerText: {
            fontSize: 14,
            color: theme.textSecondary,
            marginBottom: 12,
        },
        timerValue: {
            fontSize: 18,
            fontWeight: 'bold',
            color: timer > 30 ? theme.actionPrimary : theme.feedbackAlert,
        },
        resendContainer: {
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
        },
        resendText: {
            fontSize: 14,
            color: theme.textSecondary,
        },
        resendLink: {
            fontSize: 14,
            color: canResend ? theme.actionPrimary : theme.textSecondary,
            fontWeight: 'bold',
            marginLeft: 4,
        },
        confirmButton: {
            backgroundColor: theme.actionPrimary,
            paddingVertical: 16,
            borderRadius: 12,
            alignItems: 'center',
            marginTop: 24,
            shadowColor: theme.actionPrimary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 4,
        },
        confirmButtonDisabled: {
            backgroundColor: theme.textSecondary,
            shadowOpacity: 0,
        },
        confirmButtonText: {
            color: '#FFFFFF',
            fontSize: 18,
            fontWeight: 'bold',
            letterSpacing: 0.5,
        },
    });

    // Auto-submit quando completar os 6 dígitos
    useEffect(() => {
        if (otpCode.length === 6 && !isLoading) {
            handleVerify();
        }
    }, [otpCode]);

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Illustration */}
                <View style={styles.illustrationContainer}>
                    <View style={styles.illustration}>
                        <Text style={styles.illustrationText}>✉️</Text>
                    </View>
                    <Text style={styles.heading}>Verifique Seu Email</Text>
                    <Text style={styles.instructionText}>Digite o código que enviamos para</Text>
                    <Text style={styles.emailText}>{email}</Text>
                </View>

                {/* OTP Input */}
                <View style={styles.otpContainer}>
                    <OTPInput
                        length={6}
                        value={otpCode}
                        onChange={setOtpCode}
                    />
                </View>

                {/* Timer e Resend */}
                <View style={styles.timerContainer}>
                    <Text style={styles.timerText}>Tempo restante:</Text>
                    <Text style={styles.timerValue}>{formatTime(timer)}</Text>
                </View>

                <View style={styles.resendContainer}>
                    <Text style={styles.resendText}>Não recebeu o código?</Text>
                    <TouchableOpacity onPress={handleResend} disabled={!canResend}>
                        <Text style={styles.resendLink}>Reenviar</Text>
                    </TouchableOpacity>
                </View>

                {/* Confirm Button (opcional, pois auto-submit quando completar) */}
                <TouchableOpacity
                    style={[
                        styles.confirmButton,
                        (isLoading || otpCode.length !== 6) && styles.confirmButtonDisabled,
                    ]}
                    onPress={handleVerify}
                    disabled={isLoading || otpCode.length !== 6}
                >
                    <Text style={styles.confirmButtonText}>
                        {isLoading ? 'Verificando...' : 'Confirmar Código'}
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};

export default VerifyOTPScreen;

