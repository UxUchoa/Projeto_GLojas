import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Alert,
    SafeAreaView,
    ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../context/ThemeContext';
import { authApi } from '../../utils/api';
import CustomInput from '../../components/CustomInput';

const ForgotPasswordScreen: React.FC = () => {
    const navigation = useNavigation();
    const { theme } = useTheme();

    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const validateEmail = () => {
        if (!email.trim()) {
            setError('Email é obrigatório');
            return false;
        }
        if (!/\S+@\S+\.\S+/.test(email)) {
            setError('Email inválido');
            return false;
        }
        setError('');
        return true;
    };

    const handleSendInstructions = async () => {
        if (!validateEmail()) return;

        setIsLoading(true);
        try {
            await authApi.forgotPassword(email.trim());

            Alert.alert(
                '📧 Código Enviado!',
                'Enviamos um código de verificação para seu email.',
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            // @ts-ignore
                            navigation.navigate('ResetPasswordOTP', { email: email.trim() });
                        },
                    },
                ]
            );
        } catch (error: any) {
            console.error('❌ Erro ao enviar email:', error);

            // Por segurança, sempre mostramos mensagem de sucesso
            Alert.alert(
                '📧 Código Enviado',
                'Se o email existir em nosso sistema, você receberá um código de verificação.',
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            // @ts-ignore
                            navigation.navigate('ResetPasswordOTP', { email: email.trim() });
                        },
                    },
                ]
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
            marginBottom: 16,
        },
        instructionText: {
            fontSize: 16,
            color: theme.textSecondary,
            textAlign: 'center',
            lineHeight: 24,
            paddingHorizontal: 16,
        },
        form: {
            marginTop: 40,
            marginBottom: 24,
        },
        sendButton: {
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
        sendButtonDisabled: {
            backgroundColor: theme.textSecondary,
            shadowOpacity: 0,
        },
        sendButtonText: {
            color: '#FFFFFF',
            fontSize: 18,
            fontWeight: 'bold',
            letterSpacing: 0.5,
        },
        footer: {
            alignItems: 'center',
            marginTop: 32,
        },
        backLink: {
            fontSize: 16,
            color: theme.actionPrimary,
            fontWeight: '600',
        },
    });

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
                        <Text style={styles.illustrationText}>🔐</Text>
                    </View>
                    <Text style={styles.heading}>Esqueceu a Senha?</Text>
                    <Text style={styles.instructionText}>
                        Não se preocupe. Digite seu email abaixo e enviaremos instruções para redefinir sua senha.
                    </Text>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    <CustomInput
                        label="Email"
                        value={email}
                        onChangeText={(text) => {
                            setEmail(text);
                            setError('');
                        }}
                        placeholder="voce@exemplo.com"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        error={error}
                    />

                    <TouchableOpacity
                        style={[styles.sendButton, isLoading && styles.sendButtonDisabled]}
                        onPress={handleSendInstructions}
                        disabled={isLoading}
                    >
                        <Text style={styles.sendButtonText}>
                            {isLoading ? 'Enviando...' : 'Enviar Instruções'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Text style={styles.backLink}>← Voltar ao Login</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default ForgotPasswordScreen;

