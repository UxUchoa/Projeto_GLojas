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
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../store';
import { login } from '../../store/slices/authSlice';
import CustomInput from '../../components/CustomInput';
import PasswordInput from '../../components/PasswordInput';

const LoginScreen: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  const { theme } = useTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email inválido';
    }

    if (!password) {
      newErrors.password = 'Senha é obrigatória';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const result = await dispatch(login({ email, password })).unwrap();

      console.log('✅ Login bem-sucedido:', result);

      // O AppNavigator automaticamente mudará para Main quando isAuthenticated = true
      // Não precisa navegar manualmente!

    } catch (error: any) {
      let errorMessage = 'Erro ao fazer login. Tente novamente.';

      // Extrair mensagem do erro da API
      if (error?.message?.includes('401') || error?.message?.includes('Email ou senha incorretos')) {
        errorMessage = 'Email ou senha incorretos';
      } else if (error?.message?.includes('403') || error?.message?.includes('não verificado')) {
        errorMessage = 'Email não verificado. Por favor, verifique seu email primeiro.';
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
        '🔒 Erro no Login',
        errorMessage,
        [
          {
            text: 'OK',
            style: 'default',
          },
        ],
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
    logoContainer: {
      alignItems: 'center',
      marginBottom: 40,
    },
    logo: {
      width: 80,
      height: 80,
      borderRadius: 20,
      backgroundColor: theme.actionPrimary,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 16,
    },
    heading: {
      fontSize: 32,
      fontWeight: 'bold',
      color: theme.textPrimary,
      textAlign: 'center',
      marginBottom: 8,
    },
    subheading: {
      fontSize: 16,
      color: theme.textSecondary,
      textAlign: 'center',
    },
    form: {
      marginBottom: 24,
    },
    forgotPasswordContainer: {
      alignItems: 'flex-end',
      marginBottom: 24,
    },
    forgotPasswordText: {
      fontSize: 14,
      color: theme.actionPrimary,
      fontWeight: '600',
    },
    loginButton: {
      backgroundColor: theme.actionPrimary,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
      shadowColor: theme.actionPrimary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 4,
    },
    loginButtonDisabled: {
      backgroundColor: theme.textSecondary,
      shadowOpacity: 0,
    },
    loginButtonText: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: 'bold',
      letterSpacing: 0.5,
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'center',
      marginTop: 32,
    },
    footerText: {
      fontSize: 14,
      color: theme.textSecondary,
    },
    signUpText: {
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
          {/* Logo e Header */}
          <View style={styles.logoContainer}>
            <View style={styles.logo}>
              <Ionicons name="business" size={40} color="#FFFFFF" />
            </View>
            <Text style={styles.heading}>Bem-vindo de Volta!</Text>
            <Text style={styles.subheading}>Entre na sua conta.</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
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
              error={errors.password}
            />

            <TouchableOpacity
              style={styles.forgotPasswordContainer}
              onPress={() => {
                // @ts-ignore
                navigation.navigate('ForgotPassword');
              }}
            >
              <Text style={styles.forgotPasswordText}>Esqueceu sua senha?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              <Text style={styles.loginButtonText}>
                {isLoading ? 'Entrando...' : 'Entrar'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Não tem uma conta?</Text>
            <TouchableOpacity onPress={() => {
              // @ts-ignore
              navigation.navigate('SignUp');
            }}>
              <Text style={styles.signUpText}>Cadastre-se</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default LoginScreen; 