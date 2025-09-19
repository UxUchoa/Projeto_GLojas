import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Product } from '../../types';
import { productsApi } from '../../utils/api';
import uuid from 'react-native-uuid';

interface ProductState {
  products: Product[];
  selectedProduct: Product | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: ProductState = {
  products: [],
  selectedProduct: null,
  isLoading: false,
  error: null,
};

// Async thunks conectados à API real
export const fetchProducts = createAsyncThunk('products/fetchProducts', async () => {
  try {
    const response = await productsApi.getAll();
    return response;
  } catch (error) {
    // Se a API não tiver produtos, retorna uma lista vazia
    console.warn('Erro ao buscar produtos da API, usando lista vazia:', error);
    return [];
  }
});

export const createProduct = createAsyncThunk(
  'products/createProduct',
  async (productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      // Não adiciona created_at e updated_at - o backend vai gerar
      const response = await productsApi.create(productData);
      return response;
    } catch (error) {
      // Fallback: criar produto localmente se a API falhar
      console.warn('Erro ao criar produto na API, criando localmente:', error);
      const newProduct: Product = {
        ...productData,
        id: uuid.v4() as string,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return newProduct;
    }
  }
);

export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async (product: Product) => {
    try {
      // Remove campos que o backend vai gerenciar
      const { id, createdAt, updatedAt, ...productData } = product;
      const response = await productsApi.update(id, productData);
      return response;
    } catch (error) {
      // Fallback: retornar produto atualizado localmente
      console.warn('Erro ao atualizar produto na API, atualizando localmente:', error);
      return {
        ...product,
        updatedAt: new Date().toISOString(),
      };
    }
  }
);

export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async (productId: string) => {
    try {
      await productsApi.delete(productId);
      return productId;
    } catch (error) {
      // Fallback: deletar localmente mesmo se a API falhar
      console.warn('Erro ao deletar produto na API, deletando localmente:', error);
      return productId;
    }
  }
);

export const updateStock = createAsyncThunk(
  'products/updateStock',
  async ({ productId, quantity }: { productId: string; quantity: number }) => {
    // Para esta operação, vamos apenas retornar os dados para atualização local
    // Em uma implementação real, você faria uma chamada específica para atualizar o estoque
    return { productId, quantity };
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSelectedProduct: (state, action: PayloadAction<Product | null>) => {
      state.selectedProduct = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Products
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action: PayloadAction<Product[]>) => {
        state.isLoading = false;
        state.products = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Erro ao buscar produtos';
      })
      // Create Product
      .addCase(createProduct.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createProduct.fulfilled, (state, action: PayloadAction<Product>) => {
        state.isLoading = false;
        state.products.push(action.payload);
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Erro ao criar produto';
      })
      // Update Product
      .addCase(updateProduct.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateProduct.fulfilled, (state, action: PayloadAction<Product>) => {
        state.isLoading = false;
        const index = state.products.findIndex(p => p.id === action.payload.id);
        if (index !== -1) {
          state.products[index] = action.payload;
        }
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Erro ao atualizar produto';
      })
      // Delete Product
      .addCase(deleteProduct.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteProduct.fulfilled, (state, action: PayloadAction<string>) => {
        state.isLoading = false;
        state.products = state.products.filter(p => p.id !== action.payload);
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Erro ao deletar produto';
      })
      // Update Stock
      .addCase(updateStock.fulfilled, (state, action) => {
        const { productId, quantity } = action.payload;
        const product = state.products.find(p => p.id === productId);
        if (product) {
          product.stock = quantity;
        }
      });
  },
});

export const { setSelectedProduct, clearError } = productSlice.actions;
export default productSlice.reducer; 