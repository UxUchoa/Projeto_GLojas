import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { User } from '../../types';
import * as SecureStore from 'expo-secure-store';
import { authApi } from '../../utils/api';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  isLoading: false,
  isAuthenticated: false,
  error: null,
};

// Async thunks
export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }: { email: string; password: string }) => {
    // Login com API real
    const response = await authApi.login(email.trim(), password);

    // Salvar token e user no SecureStore
    await SecureStore.setItemAsync('accessToken', response.access_token);
    await SecureStore.setItemAsync('userToken', JSON.stringify(response.user));

    return response.user;
  }
);

export const logout = createAsyncThunk('auth/logout', async () => {
  await SecureStore.deleteItemAsync('userToken');
  await SecureStore.deleteItemAsync('accessToken');
});

export const checkAuth = createAsyncThunk('auth/checkAuth', async () => {
  const token = await SecureStore.getItemAsync('userToken');
  if (token) {
    return JSON.parse(token) as User;
  }
  throw new Error('No token found');
});

export const updateUser = createAsyncThunk(
  'auth/updateUser',
  async (userData: Partial<User>) => {
    // Simulação de atualização - em produção seria uma chamada à API
    const token = await SecureStore.getItemAsync('userToken');
    if (token) {
      const currentUser = JSON.parse(token) as User;
      const updatedUser = { ...currentUser, ...userData };
      await SecureStore.setItemAsync('userToken', JSON.stringify(updatedUser));
      return updatedUser;
    }
    throw new Error('User not found');
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action: PayloadAction<User>) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Erro no login';
        state.isAuthenticated = false;
      })
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      // Check Auth
      .addCase(checkAuth.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(checkAuth.fulfilled, (state, action: PayloadAction<User>) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(checkAuth.rejected, (state) => {
        state.isLoading = false;
        state.isAuthenticated = false;
      })
      // Update User
      .addCase(updateUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action: PayloadAction<User>) => {
        state.isLoading = false;
        state.user = action.payload;
        state.error = null;
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Erro ao atualizar usuário';
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer; 