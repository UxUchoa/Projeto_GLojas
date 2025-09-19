import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Sale, SaleItem, CartItem } from '../../types';
import { salesApi } from '../../utils/api';
import uuid from 'react-native-uuid';

interface SaleState {
  sales: Sale[];
  currentSale: Sale | null;
  cart: CartItem[];
  isLoading: boolean;
  error: string | null;
}

const initialState: SaleState = {
  sales: [],
  currentSale: null,
  cart: [],
  isLoading: false,
  error: null,
};

// Async thunks conectados à API real
export const fetchSales = createAsyncThunk('sales/fetchSales', async () => {
  try {
    const response = await salesApi.getAll();
    return response;
  } catch (error) {
    console.warn('Erro ao buscar vendas da API, usando lista vazia:', error);
    return [];
  }
});

export const createSale = createAsyncThunk(
  'sales/createSale',
  async (saleData: Omit<Sale, 'id' | 'createdAt'>, { rejectWithValue }) => {
    try {
      // Não adiciona created_at - o backend vai gerar
      const response = await salesApi.create(saleData);
      return response;
    } catch (error: any) {
      // Capturar erros específicos da API (como estoque insuficiente)
      if (error?.response?.data?.detail) {
        return rejectWithValue(error.response.data.detail);
      }
      if (error?.message) {
        return rejectWithValue(error.message);
      }
      return rejectWithValue('Erro ao processar a venda');
    }
  }
);

const saleSlice = createSlice({
  name: 'sales',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      const existingItem = state.cart.find(
        item => item.product.id === action.payload.product.id &&
                item.variation?.id === action.payload.variation?.id
      );
      
      if (existingItem) {
        existingItem.quantity += action.payload.quantity;
        existingItem.total = existingItem.quantity * existingItem.unitPrice;
      } else {
        state.cart.push(action.payload);
      }
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.cart = state.cart.filter(item => item.id !== action.payload);
    },
    updateCartItem: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
      const item = state.cart.find(item => item.id === action.payload.id);
      if (item) {
        item.quantity = action.payload.quantity;
        item.total = item.quantity * item.unitPrice;
      }
    },
    clearCart: (state) => {
      state.cart = [];
    },
    setCurrentSale: (state, action: PayloadAction<Sale | null>) => {
      state.currentSale = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Sales
      .addCase(fetchSales.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSales.fulfilled, (state, action: PayloadAction<Sale[]>) => {
        state.isLoading = false;
        state.sales = action.payload;
      })
      .addCase(fetchSales.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Erro ao buscar vendas';
      })
      // Create Sale
      .addCase(createSale.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createSale.fulfilled, (state, action: PayloadAction<Sale>) => {
        state.isLoading = false;
        state.sales.push(action.payload);
        state.cart = [];
      })
      .addCase(createSale.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Erro ao criar venda';
      });
  },
});

export const {
  addToCart,
  removeFromCart,
  updateCartItem,
  clearCart,
  setCurrentSale,
} = saleSlice.actions;

export default saleSlice.reducer; 