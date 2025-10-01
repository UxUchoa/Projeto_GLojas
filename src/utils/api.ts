import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// URLs possíveis para testar
const API_URLS = [
  'http://10.0.2.2:8000',      // Emulador Android
  'http://192.168.0.2:8000',   // IP da rede local
  'http://localhost:8000',      // iOS Simulator
  'http://127.0.0.1:8000',     // Localhost alternativo
];

let API_BASE_URL = API_URLS[0]; // Começa com o primeiro

// Função para testar qual URL funciona
const testAPIConnection = async () => {
  for (const url of API_URLS) {
    try {
      console.log(`Testando conexão com: ${url}`);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(`${url}/`, {
        method: 'GET',
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      if (response.ok) {
        API_BASE_URL = url;
        console.log(`✅ Conexão estabelecida com: ${url}`);
        return url;
      }
    } catch (error) {
      console.log(`❌ Falha ao conectar com: ${url}`);
    }
  }
  console.log('⚠️ Nenhuma URL da API funcionou, usando dados locais');
  return null;
};

// Testa a conexão na inicialização
testAPIConnection();

// Função para obter o token JWT
const getAuthToken = async (): Promise<string | null> => {
  try {
    return await SecureStore.getItemAsync('accessToken');
  } catch (error) {
    console.error('Erro ao obter token:', error);
    return null;
  }
};

// Função auxiliar para fazer requisições
export const apiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;

  // Obter token de autenticação
  const token = await getAuthToken();

  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      // Adiciona token JWT se existir
      ...(token && { 'Authorization': `Bearer ${token}` }),
    },
  };

  try {
    console.log(`🌐 Fazendo requisição para: ${url}`);
    if (token) {
      console.log('🔐 Token JWT incluído na requisição');
    }
    if (options.body) {
      console.log(`📤 Dados enviados:`, JSON.parse(options.body as string));
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(url, {
      ...defaultOptions,
      ...options,
      signal: options.signal || controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      let errorMessage = `${response.status} ${response.statusText}`;

      // Tenta obter detalhes do erro do servidor
      try {
        const errorData = await response.json();
        console.log(`❌ Detalhes do erro ${response.status}:`, errorData);
        errorMessage = `${response.status}: ${JSON.stringify(errorData)}`;
      } catch (e) {
        console.log(`❌ Erro ${response.status} sem detalhes JSON`);
      }

      throw new Error(`API Error: ${errorMessage}`);
    }

    const data = await response.json();
    console.log(`✅ Resposta recebida de: ${url}`, data);
    return data;
  } catch (error) {
    console.log(`❌ Erro na requisição para: ${url}`, error);
    throw error;
  }
};

// ==============================================
// TRANSFORMAÇÕES - PRODUCT
// ==============================================

const transformProductForBackend = (product: any) => {
  // O backend agora espera images como uma lista (array), não uma string
  let images = [];
  if (Array.isArray(product.images)) {
    images = product.images;
  } else if (typeof product.images === 'string' && product.images.trim()) {
    images = product.images.split(',').map((img: string) => img.trim()).filter((img: string) => img);
  }

  const backendProduct = {
    name: product.name,
    description: product.description || '',
    price: product.price,
    cost: product.cost,
    sku: product.sku,
    category: product.category,
    stock: product.stock,
    images: images,
    is_active: product.isActive !== undefined ? product.isActive : true,
    variations: product.variations || []
  };

  // Remove campos que não devem ser enviados na criação
  delete (backendProduct as any).id;
  delete (backendProduct as any).created_at;
  delete (backendProduct as any).updated_at;
  delete (backendProduct as any).createdAt;
  delete (backendProduct as any).updatedAt;

  return backendProduct;
};

const transformProductFromBackend = (product: any) => {
  // Se images já for um array, retorna como está. Se for string, converte.
  let images = [];
  if (Array.isArray(product.images)) {
    images = product.images;
  } else if (typeof product.images === 'string' && product.images.trim()) {
    images = product.images.split(',').filter((img: string) => img.trim());
  }

  return {
    ...product,
    isActive: product.is_active,
    images: images,
    createdAt: product.created_at,
    updatedAt: product.updated_at || product.created_at,
    variations: product.variations || []
  };
};



// ==============================================
// TRANSFORMAÇÕES - SUPPLIER
// ==============================================

const transformSupplierForBackend = (supplier: any) => {
  const backendSupplier: any = {
    name: supplier.name,
    contact: supplier.contact,
  };

  // Adiciona campos opcionais apenas se tiverem valor
  if (supplier.email) backendSupplier.email = supplier.email;
  if (supplier.phone) backendSupplier.phone = supplier.phone;
  if (supplier.cnpj) backendSupplier.cnpj = supplier.cnpj;

  // Campos de endereço
  if (supplier.address?.street) backendSupplier.street = supplier.address.street;
  if (supplier.address?.number) backendSupplier.number = supplier.address.number;
  if (supplier.address?.complement) backendSupplier.complement = supplier.address.complement;
  if (supplier.address?.neighborhood) backendSupplier.neighborhood = supplier.address.neighborhood;
  if (supplier.address?.city) backendSupplier.city = supplier.address.city;
  if (supplier.address?.state) backendSupplier.state = supplier.address.state;
  if (supplier.address?.zipCode) backendSupplier.zip_code = supplier.address.zipCode;

  return backendSupplier;
};

const transformSupplierFromBackend = (supplier: any) => {
  return {
    ...supplier,
    createdAt: supplier.created_at,
    address: supplier.street ? {
      street: supplier.street,
      number: supplier.number,
      complement: supplier.complement,
      neighborhood: supplier.neighborhood,
      city: supplier.city,
      state: supplier.state,
      zipCode: supplier.zip_code,
    } : undefined,
  };
};

// ==============================================
// TRANSFORMAÇÕES - SALE
// ==============================================

// Função helper para extrair ID numérico
const extractNumericId = (id: string | number): number => {
  if (typeof id === 'number') return id;

  // Se for string, tentar converter
  const numId = parseInt(id);
  if (!isNaN(numId)) return numId;

  // Se for UUID ou string não numérica, usar hash simples como fallback
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    const char = id.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
};

const transformSaleForBackend = (sale: any) => {
  console.log('🔍 Dados da venda recebidos para transformação:', sale);

  // Verificar e converter seller_id
  let sellerId = 1; // Fallback para admin
  if (sale.seller?.id) {
    if (sale.seller.id === '1' || sale.seller.id === 'admin') {
      sellerId = 1;
    } else {
      sellerId = extractNumericId(sale.seller.id);
    }
  }

  console.log('👤 Seller ID final:', sellerId);

  // Transformar itens com melhor tratamento de IDs
  const transformedItems = sale.items.map((item: any, index: number) => {
    console.log(`📦 Item ${index + 1}:`, item);

    let productId;
    if (item.product.id) {
      productId = extractNumericId(item.product.id);
    } else {
      console.error(`❌ Product sem ID no item ${index + 1}:`, item.product);
      throw new Error(`Product sem ID válido`);
    }

    let variationId = null;
    if (item.variation?.id) {
      variationId = extractNumericId(item.variation.id);
    }

    console.log(`🔢 IDs convertidos - Product: ${productId}, Variation: ${variationId}`);

    return {
      product_id: productId,
      variation_id: variationId,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      total: item.total,
    };
  });

  const backendSale = {
    seller_id: sellerId,
    total: sale.total,
    discount: sale.discount || 0,
    payment_method: typeof sale.paymentMethod === 'object' ? sale.paymentMethod.type : sale.paymentMethod,
    status: sale.status,
    receipt_sent: sale.receiptSent || false,
    items: transformedItems,
  };

  console.log('📤 Dados finais para backend:', backendSale);

  return backendSale;
};

const transformSaleFromBackend = (sale: any) => {
  return {
    ...sale,
    createdAt: sale.created_at,
    receiptSent: sale.receipt_sent,
    paymentMethod: { type: sale.payment_method },
    // Nota: customer e seller precisariam ser populados separadamente
  };
};

// ==============================================
// TRANSFORMAÇÕES - EXPENSE
// ==============================================

const transformExpenseForBackend = (expense: any) => {
  const backendExpense = {
    description: expense.description,
    category: expense.category,
    amount: expense.amount,
    date: new Date(expense.date).toISOString(),
    supplier_id: expense.supplier?.id ? parseInt(expense.supplier.id) : null,
  };

  // Remove campos que não devem ser enviados
  delete (backendExpense as any).id;
  delete (backendExpense as any).created_at;
  delete (backendExpense as any).createdAt;
  delete (backendExpense as any).supplier;

  return backendExpense;
};

const transformExpenseFromBackend = (expense: any) => {
  return {
    ...expense,
    createdAt: expense.created_at,
    date: expense.date,
    // Nota: supplier precisaria ser populado separadamente
  };
};

// ==============================================
// APIs CORRIGIDAS
// ==============================================

// Funções específicas para produtos
export const productsApi = {
  getAll: async () => {
    const products = await apiRequest('/products/');
    return Array.isArray(products) ? products.map(transformProductFromBackend) : [];
  },
  getById: async (id: string) => {
    const product = await apiRequest(`/products/${id}`);
    return transformProductFromBackend(product);
  },
  create: async (product: any) => {
    console.log('📤 Dados originais do produto:', product);
    const backendProduct = transformProductForBackend(product);
    console.log('📤 Dados transformados para backend:', backendProduct);

    const response = await apiRequest('/products/', {
      method: 'POST',
      body: JSON.stringify(backendProduct),
    });

    return transformProductFromBackend(response);
  },
  update: async (id: string, product: any) => {
    const backendProduct = transformProductForBackend(product);
    const response = await apiRequest(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(backendProduct),
    });
    return transformProductFromBackend(response);
  },
  delete: (id: string) => apiRequest(`/products/${id}`, {
    method: 'DELETE',
  }),
};



// Funções específicas para fornecedores
export const suppliersApi = {
  getAll: async () => {
    const suppliers = await apiRequest('/suppliers/');
    return Array.isArray(suppliers) ? suppliers.map(transformSupplierFromBackend) : [];
  },
  getById: async (id: string) => {
    const supplier = await apiRequest(`/suppliers/${id}`);
    return transformSupplierFromBackend(supplier);
  },
  create: async (supplier: any) => {
    console.log('📤 Dados originais do fornecedor:', supplier);
    const backendSupplier = transformSupplierForBackend(supplier);
    console.log('📤 Dados transformados para backend:', backendSupplier);

    const response = await apiRequest('/suppliers/', {
      method: 'POST',
      body: JSON.stringify(backendSupplier),
    });

    return transformSupplierFromBackend(response);
  },
  update: async (id: string, supplier: any) => {
    const backendSupplier = transformSupplierForBackend(supplier);
    const response = await apiRequest(`/suppliers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(backendSupplier),
    });
    return transformSupplierFromBackend(response);
  },
  delete: (id: string) => apiRequest(`/suppliers/${id}`, {
    method: 'DELETE',
  }),
};

// Funções específicas para vendas
export const salesApi = {
  getAll: async () => {
    const sales = await apiRequest('/sales/');
    return Array.isArray(sales) ? sales.map(transformSaleFromBackend) : [];
  },
  getById: async (id: string) => {
    const sale = await apiRequest(`/sales/${id}`);
    return transformSaleFromBackend(sale);
  },
  create: async (sale: any) => {
    console.log('📤 Dados originais da venda:', sale);
    const backendSale = transformSaleForBackend(sale);
    console.log('📤 Dados transformados para backend:', backendSale);

    const response = await apiRequest('/sales/', {
      method: 'POST',
      body: JSON.stringify(backendSale),
    });

    return transformSaleFromBackend(response);
  },
};

// Funções específicas para despesas
export const expensesApi = {
  getAll: async () => {
    const expenses = await apiRequest('/expenses/');
    return Array.isArray(expenses) ? expenses.map(transformExpenseFromBackend) : [];
  },
  getById: async (id: string) => {
    const expense = await apiRequest(`/expenses/${id}`);
    return transformExpenseFromBackend(expense);
  },
  create: async (expense: any) => {
    console.log('📤 Dados originais da despesa:', expense);
    const backendExpense = transformExpenseForBackend(expense);
    console.log('📤 Dados transformados para backend:', backendExpense);

    const response = await apiRequest('/expenses/', {
      method: 'POST',
      body: JSON.stringify(backendExpense),
    });

    return transformExpenseFromBackend(response);
  },
  update: async (id: string, expense: any) => {
    const backendExpense = transformExpenseForBackend(expense);
    const response = await apiRequest(`/expenses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(backendExpense),
    });
    return transformExpenseFromBackend(response);
  },
  delete: (id: string) => apiRequest(`/expenses/${id}`, {
    method: 'DELETE',
  }),
};

// ==============================================
// FUNÇÕES DE AUTENTICAÇÃO
// ==============================================

export const authApi = {
  // Registro de novo usuário
  register: async (userData: { name: string; email: string; password: string }) => {
    console.log('📤 Registrando usuário:', userData.email);
    const response = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    return response;
  },

  // Verificar email com OTP
  verifyEmail: async (email: string, otpCode: string) => {
    console.log('📤 Verificando email:', email);
    const response = await apiRequest('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ email, otp_code: otpCode }),
    });
    return response;
  },

  // Reenviar OTP
  resendOTP: async (email: string) => {
    console.log('📤 Reenviando OTP para:', email);
    const response = await apiRequest('/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    return response;
  },

  // Login
  login: async (email: string, password: string) => {
    console.log('📤 Fazendo login:', email);
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return response;
  },

  // Esqueci minha senha
  forgotPassword: async (email: string) => {
    console.log('📤 Solicitando recuperação de senha:', email);
    const response = await apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    return response;
  },

  // Resetar senha
  resetPassword: async (email: string, resetToken: string, newPassword: string) => {
    console.log('📤 Resetando senha para:', email);
    const response = await apiRequest('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, reset_token: resetToken, new_password: newPassword }),
    });
    return response;
  },

  // Mudar senha (usuário logado)
  changePassword: async (currentPassword: string, newPassword: string) => {
    console.log('📤 Mudando senha');
    const response = await apiRequest('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
    });
    return response;
  },
};