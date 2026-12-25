import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  fetchAdminOrders as fetchAdminOrdersApi,
  fetchMyShopOrders as fetchMyShopOrdersApi,
} from '@/api/shelterApi';
import { logout } from './authSlice';
import { getErrorMessage, toRejectedPayload } from './utils';

const initialState = {
  myOrders: [],
  myStatus: 'idle', // idle | loading | ready | error
  myError: null,
  adminOrders: [],
  adminStatus: 'idle',
  adminError: null,
};

export const fetchMyOrders = createAsyncThunk(
  'orders/fetchMy',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchMyShopOrdersApi();
    } catch (error) {
      return rejectWithValue(toRejectedPayload(error, 'Не удалось загрузить ваши заказы'));
    }
  },
);

export const fetchAdminOrders = createAsyncThunk(
  'orders/fetchAdmin',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchAdminOrdersApi();
    } catch (error) {
      return rejectWithValue(toRejectedPayload(error, 'Не удалось загрузить заказы'));
    }
  },
);

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyOrders.pending, (state) => {
        state.myStatus = 'loading';
        state.myError = null;
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.myOrders = action.payload;
        state.myStatus = 'ready';
        state.myError = null;
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.myStatus = 'error';
        state.myError = getErrorMessage(action, 'Не удалось загрузить ваши заказы');
      })
      .addCase(fetchAdminOrders.pending, (state) => {
        state.adminStatus = 'loading';
        state.adminError = null;
      })
      .addCase(fetchAdminOrders.fulfilled, (state, action) => {
        state.adminOrders = action.payload;
        state.adminStatus = 'ready';
        state.adminError = null;
      })
      .addCase(fetchAdminOrders.rejected, (state, action) => {
        state.adminStatus = 'error';
        state.adminError = getErrorMessage(action, 'Не удалось загрузить заказы');
      })
      // При выходе из аккаунта чужие заказы не должны оставаться в памяти.
      .addCase(logout, (state) => {
        state.myOrders = [];
        state.myStatus = 'idle';
        state.myError = null;
        state.adminOrders = [];
        state.adminStatus = 'idle';
        state.adminError = null;
      });
  },
});

export default ordersSlice.reducer;
