import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Supplier } from '../../types';
import { suppliersApi } from '../../utils/api';
import uuid from 'react-native-uuid';

interface SupplierState {
  suppliers: Supplier[];
  selectedSupplier: Supplier | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: SupplierState = {
  suppliers: [],
  selectedSupplier: null,
  isLoading: false,
  error: null,
};

// Async thunks conectados à API real
export const fetchSuppliers = createAsyncThunk('suppliers/fetchSuppliers', async () => {
  try {
    const response = await suppliersApi.getAll();
    return response;
  } catch (error) {
    console.warn('Erro ao buscar fornecedores da API, usando lista vazia:', error);
    return [];
  }
});

export const createSupplier = createAsyncThunk(
  'suppliers/createSupplier',
  async (supplierData: Omit<Supplier, 'id' | 'createdAt'>) => {
    try {
      // Não adiciona created_at - o backend vai gerar
      const response = await suppliersApi.create(supplierData);
      return response;
    } catch (error) {
      // Fallback: criar fornecedor localmente se a API falhar
      console.warn('Erro ao criar fornecedor na API, criando localmente:', error);
      const newSupplier: Supplier = {
        ...supplierData,
        id: uuid.v4() as string,
        createdAt: new Date().toISOString(),
      };
      return newSupplier;
    }
  }
);

export const updateSupplier = createAsyncThunk(
  'suppliers/updateSupplier',
  async (supplier: Supplier) => {
    try {
      // Remove campos que o backend vai gerenciar
      const { id, createdAt, ...supplierData } = supplier;
      const response = await suppliersApi.update(id, supplierData);
      return response;
    } catch (error) {
      // Fallback: retornar fornecedor atualizado localmente
      console.warn('Erro ao atualizar fornecedor na API, atualizando localmente:', error);
      return supplier;
    }
  }
);

export const deleteSupplier = createAsyncThunk(
  'suppliers/deleteSupplier',
  async (supplierId: string) => {
    try {
      await suppliersApi.delete(supplierId);
      return supplierId;
    } catch (error) {
      // Fallback: deletar localmente mesmo se a API falhar
      console.warn('Erro ao deletar fornecedor na API, deletando localmente:', error);
      return supplierId;
    }
  }
);

const supplierSlice = createSlice({
  name: 'suppliers',
  initialState,
  reducers: {
    setSelectedSupplier: (state, action: PayloadAction<Supplier | null>) => {
      state.selectedSupplier = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Suppliers
      .addCase(fetchSuppliers.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSuppliers.fulfilled, (state, action: PayloadAction<Supplier[]>) => {
        state.isLoading = false;
        state.suppliers = action.payload;
      })
      .addCase(fetchSuppliers.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Erro ao buscar fornecedores';
      })
      // Create Supplier
      .addCase(createSupplier.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createSupplier.fulfilled, (state, action: PayloadAction<Supplier>) => {
        state.isLoading = false;
        state.suppliers.push(action.payload);
      })
      .addCase(createSupplier.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Erro ao criar fornecedor';
      })
      // Update Supplier
      .addCase(updateSupplier.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateSupplier.fulfilled, (state, action: PayloadAction<Supplier>) => {
        state.isLoading = false;
        const index = state.suppliers.findIndex(s => s.id === action.payload.id);
        if (index !== -1) {
          state.suppliers[index] = action.payload;
        }
      })
      .addCase(updateSupplier.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Erro ao atualizar fornecedor';
      })
      // Delete Supplier
      .addCase(deleteSupplier.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteSupplier.fulfilled, (state, action: PayloadAction<string>) => {
        state.isLoading = false;
        state.suppliers = state.suppliers.filter(s => s.id !== action.payload);
      })
      .addCase(deleteSupplier.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Erro ao deletar fornecedor';
      });
  },
});

export const { setSelectedSupplier, clearError } = supplierSlice.actions;
export default supplierSlice.reducer; 