import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert,
    SafeAreaView,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { authApi } from '../../utils/api';
import PasswordInput from '../../components/PasswordInput';

const NewPasswordScreen: React.FC = () => {
    const route = useRoute();
    const navigation = useNavigation();
    const { theme } = useTheme();

    // @ts-ignore
    const { email, resetToken } = route.params || {};

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<{
        newPassword?: string;
        confirmPassword?: string;
    }>({});

    const validatePassword = (password: string): string | undefined => {
        if (password.length < 8) {
            return 'Mínimo 8 caracteres';
        }
        if (password.length > 72) {
            return 'Máximo 72 caracteres';
        }
        if (!/[a-zA-Z]/.test(password)) {
            return 'Deve conter letras';
        }
        if (!/\d/.test(password)) {
            return 'Deve conter números';
        }
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
            return 'Deve conter um caractere especial';
        }
        return undefined;
    };

    const validateForm = () => {
        const newErrors: typeof errors = {};

        const passwordError = validatePassword(newPassword);
        if (passwordError) {
            newErrors.newPassword = passwordError;
        }

        if (newPassword !== confirmPassword) {
            newErrors.confirmPassword = 'As senhas não coincidem';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleResetPassword = async () => {
        if (!validateForm()) return;

        setIsLoading(true);
        try {
            await authApi.resetPassword(email, resetToken, newPassword);

            Alert.alert(
                '✅ Senha Redefinida!',
                'Sua senha foi alterada com sucesso!',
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
            let errorMessage = 'Não foi possível redefinir a senha. Tente novamente.';

            // Extrair mensagem do erro
            if (error?.message?.includes('invalid') || error?.message?.includes('expired') || error?.message?.includes('inválido') || error?.message?.includes('expirado')) {
                errorMessage = 'Código inválido ou expirado. Solicite um novo código.';
            } else if (error?.message?.includes('API Error')) {
                const match = error.message.match(/{"detail":"([^"]+)"}/);
                if (match) {
                    errorMessage = match[1];
                }
            } else if (error?.message) {
                errorMessage = error.message;
            }

            // Mostrar erro visual
            Alert.alert(
                '❌ Erro ao Redefinir Senha',
                errorMessage,
                [{ text: 'OK', style: 'default' }],
                { cancelable: false }
            );
        } finally {
            setIsLoading(false);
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
            backgroundColor: theme.feedbackSuccess + '20',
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
            lineHeight: 24,
        },
        form: {
            marginTop: 32,
            marginBottom: 24,
        },
        resetButton: {
            backgroundColor: theme.actionPrimary,
            paddingVertical: 16,
            borderRadius: 12,
            alignItems: 'center',
            marginTop: 8,
            shadowColor: theme.actionPrimary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 4,
        },
        resetButtonDisabled: {
            backgroundColor: theme.textSecondary,
            shadowOpacity: 0,
        },
        resetButtonText: {
            color: '#FFFFFF',
            fontSize: 18,
            fontWeight: 'bold',
            letterSpacing: 0.5,
        },
    });

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={{ flex: 1 }}
            >
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Illustration */}
                    <View style={styles.illustrationContainer}>
                        <View style={styles.illustration}>
                            <Text style={styles.illustrationText}>🔒</Text>
                        </View>
                        <Text style={styles.heading}>Nova Senha</Text>
                        <Text style={styles.instructionText}>
                            Defina uma senha forte para proteger sua conta
                        </Text>
                    </View>

                    {/* Form */}
                    <View style={styles.form}>
                        <PasswordInput
                            label="Nova Senha"
                            value={newPassword}
                            onChangeText={setNewPassword}
                            placeholder="********"
                            helperText="8-72 caracteres, com números, letras e um caractere especial."
                            error={errors.newPassword}
                        />

                        <PasswordInput
                            label="Confirmar Nova Senha"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            placeholder="********"
                            error={errors.confirmPassword}
                        />

                        <TouchableOpacity
                            style={[styles.resetButton, isLoading && styles.resetButtonDisabled]}
                            onPress={handleResetPassword}
                            disabled={isLoading}
                        >
                            <Text style={styles.resetButtonText}>
                                {isLoading ? 'Redefinindo...' : 'Redefinir Senha'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default NewPasswordScreen;

