import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchShopProducts as fetchShopProductsApi } from '@/api/shelterApi';
import { getErrorMessage, toRejectedPayload } from './utils';

const initialState = {
  products: [],
  paymentMode: 'demo',
  status: 'idle', // idle | loading | ready | error
  error: null,
};

export const fetchShopProducts = createAsyncThunk(
  'shopProducts/fetch',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchShopProductsApi();
    } catch (error) {
      return rejectWithValue(
        toRejectedPayload(
          error,
          'Не удалось загрузить товары помощи. Проверьте, что backend запущен.',
        ),
      );
    }
  },
);

const shopProductsSlice = createSlice({
  name: 'shopProducts',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchShopProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchShopProducts.fulfilled, (state, action) => {
        state.products = action.payload.products;
        state.paymentMode = action.payload.paymentMode;
        state.status = 'ready';
        state.error = null;
      })
      .addCase(fetchShopProducts.rejected, (state, action) => {
        state.status = 'error';
        state.error = getErrorMessage(
          action,
          'Не удалось загрузить товары помощи. Проверьте, что backend запущен.',
        );
      });
  },
});

export default shopProductsSlice.reducer;
