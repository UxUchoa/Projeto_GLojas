export const PAYMENT_METHODS = [
  { key: 'dinheiro', label: 'Dinheiro' },
  { key: 'cartao_debito', label: 'Cartão de Débito' },
  { key: 'cartao_credito', label: 'Cartão de Crédito' },
  { key: 'pix', label: 'PIX' },
  { key: 'outro', label: 'Outro' },
] as const;

export const PAYMENT_METHOD_LABELS = {
  dinheiro: 'Dinheiro',
  cartao_debito: 'Cartão de Débito',
  cartao_credito: 'Cartão de Crédito',
  pix: 'PIX',
  outro: 'Outro'
} as const;

export type PaymentMethodType = keyof typeof PAYMENT_METHOD_LABELS; 