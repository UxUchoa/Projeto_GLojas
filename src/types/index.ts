export interface User {
  id: string | number;
  name: string;
  email: string;
  role: 'admin' | 'vendedor';
  is_active?: boolean;
  is_verified?: boolean;
  created_at?: string;
  createdAt?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  cost: number;
  sku: string;
  category: string;
  variations: ProductVariation[];
  stock: number;
  images: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductVariation {
  id: string;
  type: 'cor' | 'tamanho' | 'modelo';
  value: string;
  price?: number;
  stock?: number;
}



export interface Supplier {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: Address;
  cnpj?: string;
  contact: string;
  createdAt: string;
}

export interface Address {
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface Sale {
  id: string;
  items: SaleItem[];
  seller: User;
  total: number;
  discount: number;
  paymentMethod: PaymentMethod;
  status: 'pending' | 'completed' | 'cancelled';
  createdAt: string;
  receiptSent?: boolean;
}

export interface CartItem {
  id: string;
  product: Product;
  variation?: ProductVariation;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface SaleItem {
  id: string;
  product: Product;
  variation?: ProductVariation;
  quantity: number;
  unitPrice: number;
  total: number;
  status: 'pendente' | 'processando' | 'enviado' | 'entregue' | 'cancelado';
  deliveryAddress?: Address;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentMethod {
  type: 'dinheiro' | 'cartao_debito' | 'cartao_credito' | 'pix' | 'outro';
  details?: {
    installments?: number;
    transactionId?: string;
  };
}

export interface Order {
  id: string;
  items: OrderItem[];
  total: number;
  status: 'pendente' | 'processando' | 'enviado' | 'entregue' | 'cancelado';
  deliveryAddress?: Address;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  product: Product;
  variation?: ProductVariation;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Expense {
  id: string;
  description: string;
  category: string;
  amount: number;
  date: string;
  supplier?: Supplier;
  createdAt: string;
}

export interface InventoryMovement {
  id: string;
  product: Product;
  type: 'entrada' | 'saida' | 'ajuste';
  quantity: number;
  reason: string;
  user: User;
  createdAt: string;
}

export interface FinancialReport {
  period: {
    start: string;
    end: string;
  };
  totalSales: number;
  totalExpenses: number;
  profit: number;
  salesCount: number;
  topProducts: {
    product: Product;
    quantity: number;
    revenue: number;
  }[];
} 