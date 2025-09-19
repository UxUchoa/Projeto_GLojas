import { Alert } from 'react-native';

export interface ErrorInfo {
  message: string;
  code?: string;
  details?: any;
}

export class FeedbackUtils {
  static showSuccess(title: string, message?: string) {
    Alert.alert(
      title,
      message,
      [{ text: 'OK', style: 'default' }],
      { cancelable: true }
    );
  }

  static showError(error: string | ErrorInfo | Error, customTitle?: string) {
    let title = customTitle || 'Erro';
    let message = 'Ocorreu um erro inesperado';

    if (typeof error === 'string') {
      message = error;
    } else if (error instanceof Error) {
      message = error.message;
    } else if (typeof error === 'object' && error.message) {
      message = error.message;
      if (error.code) {
        message += ` (Código: ${error.code})`;
      }
    }

    Alert.alert(
      title,
      message,
      [{ text: 'OK', style: 'default' }],
      { cancelable: true }
    );
  }

  static showConfirmation(
    title: string,
    message: string,
    onConfirm: () => void,
    onCancel?: () => void,
    confirmText: string = 'Confirmar',
    cancelText: string = 'Cancelar'
  ) {
    Alert.alert(
      title,
      message,
      [
        {
          text: cancelText,
          style: 'cancel',
          onPress: onCancel,
        },
        {
          text: confirmText,
          style: 'default',
          onPress: onConfirm,
        },
      ],
      { cancelable: true }
    );
  }

  static showWarning(title: string, message: string) {
    Alert.alert(
      title,
      message,
      [{ text: 'OK', style: 'default' }],
      { cancelable: true }
    );
  }

  static showInfo(title: string, message: string) {
    Alert.alert(
      title,
      message,
      [{ text: 'OK', style: 'default' }],
      { cancelable: true }
    );
  }

  static handleAsyncError<T>(
    asyncFunction: () => Promise<T>,
    errorTitle?: string
  ): Promise<T | null> {
    return asyncFunction().catch((error) => {
      console.error('Async error:', error);
      this.showError(error, errorTitle);
      return null;
    });
  }

  static validateRequired(fields: { [key: string]: any }): string | null {
    for (const [fieldName, value] of Object.entries(fields)) {
      if (!value || (typeof value === 'string' && !value.trim())) {
        return `O campo "${fieldName}" é obrigatório`;
      }
    }
    return null;
  }

  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static validatePhone(phone: string): boolean {
    const phoneRegex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
    return phoneRegex.test(phone);
  }

  static validateCNPJ(cnpj: string): boolean {
    const cnpjRegex = /^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/;
    return cnpjRegex.test(cnpj);
  }

  static validateCPF(cpf: string): boolean {
    const cpfRegex = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/;
    return cpfRegex.test(cpf);
  }

  static formatCurrency(value: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  }

  static parseCurrency(value: string): number {
    return parseFloat(value.replace(/[^\d,]/g, '').replace(',', '.')) || 0;
  }

  static formatDate(date: Date, format: 'short' | 'long' | 'time' = 'short'): string {
    const options: Intl.DateTimeFormatOptions = {};
    
    switch (format) {
      case 'short':
        options.day = '2-digit';
        options.month = '2-digit';
        options.year = 'numeric';
        break;
      case 'long':
        options.day = 'numeric';
        options.month = 'long';
        options.year = 'numeric';
        break;
      case 'time':
        options.hour = '2-digit';
        options.minute = '2-digit';
        break;
    }

    return new Intl.DateTimeFormat('pt-BR', options).format(date);
  }
}

// Network error handling
export class NetworkError extends Error {
  constructor(message: string, public code?: string, public status?: number) {
    super(message);
    this.name = 'NetworkError';
  }
}

export class ValidationError extends Error {
  constructor(message: string, public field?: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export const handleNetworkError = (error: any): string => {
  if (error.code === 'NETWORK_ERROR') {
    return 'Sem conexão com a internet. Verifique sua conexão e tente novamente.';
  }
  
  if (error.status === 404) {
    return 'Recurso não encontrado no servidor.';
  }
  
  if (error.status === 401) {
    return 'Sessão expirada. Faça login novamente.';
  }
  
  if (error.status === 403) {
    return 'Você não tem permissão para realizar esta ação.';
  }
  
  if (error.status >= 500) {
    return 'Erro no servidor. Tente novamente em alguns minutos.';
  }
  
  return error.message || 'Erro de conexão inesperado.';
}; 