import { createSlice } from '@reduxjs/toolkit';
import { normalizeTheme, readInitialTheme } from '../themeStorage';

const initialState = {
  theme: readInitialTheme(),
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    setTheme(state, action) {
      const theme = normalizeTheme(action.payload);
      if (theme) state.theme = theme;
    },
    toggleTheme(state) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
    },
  },
});

export const { setTheme, toggleTheme } = themeSlice.actions;

export default themeSlice.reducer;
