import { configureStore } from '@reduxjs/toolkit';
import animalsReducer from './slices/animalsSlice';
import authReducer from './slices/authSlice';
import cartReducer, { persistCartItems } from './slices/cartSlice';
import curatorsReducer from './slices/curatorsSlice';
import externalListingsReducer from './slices/externalListingsSlice';
import ordersReducer from './slices/ordersSlice';
import shopProductsReducer from './slices/shopProductsSlice';
import themeReducer, { setTheme } from './slices/themeSlice';
import {
  THEME_STORAGE_KEY,
  applyTheme,
  normalizeTheme,
  persistTheme,
} from './themeStorage';

/** Корзина сохраняется в localStorage после каждого cart-экшена. */
const cartPersistenceMiddleware = (storeApi) => (next) => (action) => {
  const result = next(action);

  if (typeof action.type === 'string' && action.type.startsWith('cart/')) {
    persistCartItems(storeApi.getState().cart.items);
  }

  return result;
};

/** Тема применяется к <html> и сохраняется в localStorage после каждого theme-экшена. */
const themePersistenceMiddleware = (storeApi) => (next) => (action) => {
  const result = next(action);

  if (typeof action.type === 'string' && action.type.startsWith('theme/')) {
    const theme = storeApi.getState().theme.theme;
    applyTheme(theme);
    persistTheme(theme);
  }

  return result;
};

export const store = configureStore({
  reducer: {
    auth: authReducer,
    animals: animalsReducer,
    curators: curatorsReducer,
    externalListings: externalListingsReducer,
    shopProducts: shopProductsReducer,
    cart: cartReducer,
    theme: themeReducer,
    orders: ordersReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      cartPersistenceMiddleware,
      themePersistenceMiddleware,
    ),
});

// Применяем сохранённую тему до первого рендера приложения.
applyTheme(store.getState().theme.theme);

// Синхронизация темы между вкладками.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== THEME_STORAGE_KEY) return;

    const theme = normalizeTheme(event.newValue);
    if (!theme || theme === store.getState().theme.theme) return;

    store.dispatch(setTheme(theme));
  });
}
