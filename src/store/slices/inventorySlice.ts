import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { InventoryMovement } from '../../types';
import uuid from 'react-native-uuid';

interface InventoryState {
  movements: InventoryMovement[];
  isLoading: boolean;
  error: string | null;
}

const initialState: InventoryState = {
  movements: [],
  isLoading: false,
  error: null,
};

export const fetchMovements = createAsyncThunk('inventory/fetchMovements', async () => {
  return [];
});

export const createMovement = createAsyncThunk(
  'inventory/createMovement',
  async (movementData: Omit<InventoryMovement, 'id' | 'createdAt'>) => {
    const newMovement: InventoryMovement = {
      ...movementData,
      id: uuid.v4() as string,
      createdAt: new Date(),
    };
    return newMovement;
  }
);

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMovements.fulfilled, (state, action: PayloadAction<InventoryMovement[]>) => {
        state.movements = action.payload;
      })
      .addCase(createMovement.fulfilled, (state, action: PayloadAction<InventoryMovement>) => {
        state.movements.push(action.payload);
      });
  },
});

export const { clearError } = inventorySlice.actions;
export default inventorySlice.reducer; 