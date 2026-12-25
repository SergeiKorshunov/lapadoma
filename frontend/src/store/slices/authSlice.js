import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { clearToken, getToken, setToken } from '@/api/client';
import { fetchCurrentUser, loginUser, registerUser } from '@/api/shelterApi';
import { getErrorMessage, toRejectedPayload } from './utils';

const initialState = {
  user: null,
  status: 'idle', // idle | loading | ready | error (только для восстановления сессии)
  error: null,
};

/** Восстановление сессии по токену из localStorage при старте приложения. */
export const initializeAuth = createAsyncThunk(
  'auth/initialize',
  async (_, { rejectWithValue }) => {
    if (!getToken()) return null;

    try {
      return await fetchCurrentUser();
    } catch (error) {
      if (error?.status === 401) {
        clearToken();
        return null;
      }
      return rejectWithValue(
        toRejectedPayload(error, 'Не удалось проверить сессию пользователя'),
      );
    }
  },
);

export const login = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const { user, token } = await loginUser(credentials);
      setToken(token);
      return user;
    } catch (error) {
      return rejectWithValue(toRejectedPayload(error, 'Не удалось войти'));
    }
  },
);

export const register = createAsyncThunk(
  'auth/register',
  async (payload, { rejectWithValue }) => {
    try {
      const { user, token } = await registerUser(payload);
      setToken(token);
      return user;
    } catch (error) {
      return rejectWithValue(toRejectedPayload(error, 'Не удалось создать аккаунт'));
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.status = 'ready';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(initializeAuth.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.user = action.payload ?? null;
        state.status = 'ready';
        state.error = null;
      })
      .addCase(initializeAuth.rejected, (state, action) => {
        state.status = 'error';
        state.error = getErrorMessage(
          action,
          'Не удалось проверить сессию пользователя',
        );
      })
      .addCase(login.pending, (state) => {
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = 'ready';
        state.error = null;
      })
      .addCase(register.pending, (state) => {
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = 'ready';
        state.error = null;
      });
  },
});

export const { logout } = authSlice.actions;

export default authSlice.reducer;
