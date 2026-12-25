import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchCurators as fetchCuratorsApi } from '@/api/shelterApi';
import { getErrorMessage, toRejectedPayload } from './utils';

const initialState = {
  curators: [],
  status: 'idle', // idle | loading | ready | error
  error: null,
};

export const fetchCurators = createAsyncThunk(
  'curators/fetch',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchCuratorsApi();
    } catch (error) {
      return rejectWithValue(toRejectedPayload(error, 'Не удалось загрузить кураторов'));
    }
  },
);

const curatorsSlice = createSlice({
  name: 'curators',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurators.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCurators.fulfilled, (state, action) => {
        state.curators = action.payload;
        state.status = 'ready';
        state.error = null;
      })
      .addCase(fetchCurators.rejected, (state, action) => {
        state.status = 'error';
        state.error = getErrorMessage(action, 'Не удалось загрузить кураторов');
      });
  },
});

export default curatorsSlice.reducer;
