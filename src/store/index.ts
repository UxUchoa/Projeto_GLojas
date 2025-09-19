import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import productSlice from './slices/productSlice';
import saleSlice from './slices/saleSlice';
import supplierSlice from './slices/supplierSlice';
import orderSlice from './slices/orderSlice';
import expenseSlice from './slices/expenseSlice';
import inventorySlice from './slices/inventorySlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    products: productSlice,
    sales: saleSlice,
    suppliers: supplierSlice,
    orders: orderSlice,
    expenses: expenseSlice,
    inventory: inventorySlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
        ignoredPaths: ['persist'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch; 