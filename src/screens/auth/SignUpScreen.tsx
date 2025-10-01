import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { authApi } from '../../utils/api';
import CustomInput from '../../components/CustomInput';
import PasswordInput from '../../components/PasswordInput';

const SignUpScreen: React.FC = () => {
    const navigation = useNavigation();
    const { theme } = useTheme();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<{
        name?: string;
        email?: string;
        password?: string;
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

        if (!name.trim()) {
            newErrors.name = 'Nome é obrigatório';
        }

        if (!email.trim()) {
            newErrors.email = 'Email é obrigatório';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Email inválido';
        }

        const passwordError = validatePassword(password);
        if (passwordError) {
            newErrors.password = passwordError;
        }

        if (password !== confirmPassword) {
            newErrors.confirmPassword = 'As senhas não coincidem';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSignUp = async () => {
        if (!validateForm()) return;

        setIsLoading(true);
        try {
            await authApi.register({
                name: name.trim(),
                email: email.trim(),
                password: password,
            });

            Alert.alert(
                '✅ Conta Criada!',
                'Enviamos um código de verificação para seu email.',
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            // @ts-ignore
                            navigation.navigate('VerifyOTP', { email: email.trim() });
                        },
                    },
                ]
            );
        } catch (error: any) {
            let errorMessage = 'Erro ao criar conta. Tente novamente.';

            // Extrair mensagem do erro
            if (error?.message?.includes('400') && error?.message?.includes('já cadastrado')) {
                errorMessage = 'Este email já está cadastrado. Faça login ou use outro email.';
            } else if (error?.message?.includes('API Error')) {
                const match = error.message.match(/{"detail":"([^"]+)"}/);
                if (match) {
                    errorMessage = match[1];
                }
            } else if (error?.message) {
                errorMessage = error.message;
            }

            // Mostrar erro visual para o usuário
            Alert.alert(
                '⚠️ Erro no Registro',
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
            paddingTop: 40,
            paddingBottom: 40,
        },
        illustrationContainer: {
            alignItems: 'center',
            marginBottom: 32,
        },
        illustration: {
            width: 150,
            height: 150,
            borderRadius: 75,
            backgroundColor: theme.actionPrimary + '20',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 16,
        },
        illustrationText: {
            fontSize: 60,
        },
        heading: {
            fontSize: 28,
            fontWeight: 'bold',
            color: theme.textPrimary,
            textAlign: 'center',
            marginBottom: 8,
        },
        form: {
            marginBottom: 24,
        },
        helperText: {
            fontSize: 12,
            color: theme.textSecondary,
            marginTop: -8,
            marginBottom: 16,
            marginLeft: 4,
        },
        createButton: {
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
        createButtonDisabled: {
            backgroundColor: theme.textSecondary,
            shadowOpacity: 0,
        },
        createButtonText: {
            color: '#FFFFFF',
            fontSize: 18,
            fontWeight: 'bold',
            letterSpacing: 0.5,
        },
        footer: {
            flexDirection: 'row',
            justifyContent: 'center',
            marginTop: 24,
        },
        footerText: {
            fontSize: 14,
            color: theme.textSecondary,
        },
        loginText: {
            fontSize: 14,
            color: theme.actionPrimary,
            fontWeight: 'bold',
            marginLeft: 4,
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
                            <Text style={styles.illustrationText}>🚀</Text>
                        </View>
                        <Text style={styles.heading}>Crie Sua Conta</Text>
                    </View>

                    {/* Form */}
                    <View style={styles.form}>
                        <CustomInput
                            label="Nome"
                            value={name}
                            onChangeText={setName}
                            placeholder="Seu nome completo"
                            error={errors.name}
                        />

                        <CustomInput
                            label="Email"
                            value={email}
                            onChangeText={setEmail}
                            placeholder="voce@exemplo.com"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            error={errors.email}
                        />

                        <PasswordInput
                            label="Senha"
                            value={password}
                            onChangeText={setPassword}
                            placeholder="********"
                            helperText="8-72 caracteres, com números, letras e um caractere especial."
                            error={errors.password}
                        />

                        <PasswordInput
                            label="Confirmar Senha"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            placeholder="********"
                            error={errors.confirmPassword}
                        />

                        <TouchableOpacity
                            style={[styles.createButton, isLoading && styles.createButtonDisabled]}
                            onPress={handleSignUp}
                            disabled={isLoading}
                        >
                            <Text style={styles.createButtonText}>
                                {isLoading ? 'Criando Conta...' : 'Criar Conta'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Já tem uma conta?</Text>
                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <Text style={styles.loginText}>Entrar</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default SignUpScreen;

