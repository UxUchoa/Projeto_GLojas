import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Expense } from '../../types';
import { expensesApi } from '../../utils/api';
import uuid from 'react-native-uuid';

interface ExpenseState {
  expenses: Expense[];
  selectedExpense: Expense | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: ExpenseState = {
  expenses: [],
  selectedExpense: null,
  isLoading: false,
  error: null,
};

// Async thunks conectados à API real
export const fetchExpenses = createAsyncThunk('expenses/fetchExpenses', async () => {
  try {
    const response = await expensesApi.getAll();
    return response;
  } catch (error) {
    console.warn('Erro ao buscar despesas da API, usando lista vazia:', error);
    return [];
  }
});

export const createExpense = createAsyncThunk(
  'expenses/createExpense',
  async (expenseData: Omit<Expense, 'id' | 'createdAt'>) => {
    try {
      // Não adiciona created_at - o backend vai gerar
      const response = await expensesApi.create(expenseData);
      return response;
    } catch (error) {
      // Fallback: criar despesa localmente se a API falhar
      console.warn('Erro ao criar despesa na API, criando localmente:', error);
      const newExpense: Expense = {
        ...expenseData,
        id: uuid.v4() as string,
        createdAt: new Date().toISOString(),
      };
      return newExpense;
    }
  }
);

export const updateExpense = createAsyncThunk(
  'expenses/updateExpense',
  async (expense: Expense) => {
    try {
      // Remove campos que o backend vai gerenciar
      const { id, createdAt, ...expenseData } = expense;
      const response = await expensesApi.update(id, expenseData);
      return response;
    } catch (error) {
      // Fallback: retornar despesa atualizada localmente
      console.warn('Erro ao atualizar despesa na API, atualizando localmente:', error);
      return expense;
    }
  }
);

export const deleteExpense = createAsyncThunk(
  'expenses/deleteExpense',
  async (expenseId: string) => {
    try {
      await expensesApi.delete(expenseId);
      return expenseId;
    } catch (error) {
      // Fallback: deletar localmente mesmo se a API falhar
      console.warn('Erro ao deletar despesa na API, deletando localmente:', error);
      return expenseId;
    }
  }
);

const expenseSlice = createSlice({
  name: 'expenses',
  initialState,
  reducers: {
    setSelectedExpense: (state, action: PayloadAction<Expense | null>) => {
      state.selectedExpense = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Expenses
      .addCase(fetchExpenses.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchExpenses.fulfilled, (state, action: PayloadAction<Expense[]>) => {
        state.isLoading = false;
        state.expenses = action.payload;
      })
      .addCase(fetchExpenses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Erro ao buscar despesas';
      })
      // Create Expense
      .addCase(createExpense.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createExpense.fulfilled, (state, action: PayloadAction<Expense>) => {
        state.isLoading = false;
        state.expenses.push(action.payload);
      })
      .addCase(createExpense.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Erro ao criar despesa';
      })
      // Update Expense
      .addCase(updateExpense.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateExpense.fulfilled, (state, action: PayloadAction<Expense>) => {
        state.isLoading = false;
        const index = state.expenses.findIndex(e => e.id === action.payload.id);
        if (index !== -1) {
          state.expenses[index] = action.payload;
        }
      })
      .addCase(updateExpense.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Erro ao atualizar despesa';
      })
      // Delete Expense
      .addCase(deleteExpense.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteExpense.fulfilled, (state, action: PayloadAction<string>) => {
        state.isLoading = false;
        state.expenses = state.expenses.filter(e => e.id !== action.payload);
      })
      .addCase(deleteExpense.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Erro ao deletar despesa';
      });
  },
});

export const { setSelectedExpense, clearError } = expenseSlice.actions;
export default expenseSlice.reducer; 