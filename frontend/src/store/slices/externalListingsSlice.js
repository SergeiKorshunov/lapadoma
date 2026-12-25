import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchAvitoListings } from '@/api/shelterApi';
import { getErrorMessage, toRejectedPayload } from './utils';

const initialState = {
  listings: [],
  provider: 'fixture',
  isDemo: false,
  status: 'idle', // idle | loading | ready | error
  error: null,
};

export const fetchExternalListings = createAsyncThunk(
  'externalListings/fetch',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchAvitoListings();
    } catch (error) {
      return rejectWithValue(
        toRejectedPayload(
          error,
          'Не удалось загрузить объявления Авито. Проверьте, что синхронизация настроена.',
        ),
      );
    }
  },
);

const externalListingsSlice = createSlice({
  name: 'externalListings',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchExternalListings.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchExternalListings.fulfilled, (state, action) => {
        state.listings = action.payload.listings;
        state.provider = action.payload.provider;
        state.isDemo = action.payload.isDemo;
        state.status = 'ready';
        state.error = null;
      })
      .addCase(fetchExternalListings.rejected, (state, action) => {
        state.status = 'error';
        state.error = getErrorMessage(
          action,
          'Не удалось загрузить объявления Авито. Проверьте, что синхронизация настроена.',
        );
      });
  },
});

export default externalListingsSlice.reducer;
