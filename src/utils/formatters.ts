import { PAYMENT_METHOD_LABELS } from '../constants/paymentMethods';

/**
 * Formata o nome do método de pagamento para exibição na interface
 */
export const formatPaymentMethod = (paymentMethod: string): string => {
  return PAYMENT_METHOD_LABELS[paymentMethod as keyof typeof PAYMENT_METHOD_LABELS] || paymentMethod;
};

/**
 * Formata valores monetários para exibição
 */
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
};

/**
 * Formata datas para exibição
 */
export const formatDate = (date: string | Date): string => {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date));
};

/**
 * Formata percentuais para exibição
 */
export const formatPercentage = (value: number): string => {
  return `${value.toFixed(1)}%`;
};

/**
 * Formata status para exibição
 */
export const formatStatus = (status: string): string => {
  const statusMap: { [key: string]: string } = {
    'pending': 'Pendente',
    'completed': 'Concluído',
    'cancelled': 'Cancelado',
    'pendente': 'Pendente',
    'processando': 'Processando',
    'enviado': 'Enviado',
    'entregue': 'Entregue',
    'cancelado': 'Cancelado'
  };
  
  return statusMap[status] || status;
}; 