import { createSlice } from '@reduxjs/toolkit';

const MAX_QUANTITY = 99;
const CART_STORAGE_KEY = 'lapadoma:shop-cart';

function clampQuantity(value, fallback = 1) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.min(MAX_QUANTITY, Math.max(1, Math.round(numeric)));
}

/**
 * Читает корзину из localStorage.
 * Поддерживает и старый формат с обёрткой ({ state: { items } }),
 * и простой массив, чтобы ранее сохранённая корзина не потерялась.
 */
function readStoredCartItems() {
  if (typeof window === 'undefined') return [];

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    const rawItems = Array.isArray(parsed) ? parsed : parsed?.state?.items;
    if (!Array.isArray(rawItems)) return [];

    return rawItems
      .filter((item) => item && typeof item.id === 'string' && item.id)
      .map((item) => ({
        id: item.id,
        title: String(item.title ?? ''),
        category: String(item.category ?? ''),
        kind: String(item.kind ?? 'product'),
        icon: String(item.icon ?? 'PawPrint'),
        unit: String(item.unit ?? ''),
        forWhom: String(item.forWhom ?? ''),
        price: Number(item.price) || 0,
        quantity: clampQuantity(item.quantity),
      }))
      .filter((item) => item.title);
  } catch {
    return [];
  }
}

/** Сохраняет корзину в localStorage. */
export function persistCartItems(items) {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // В приватном режиме браузер может запретить запись — корзина останется в памяти.
  }
}

function productToCartItem(product) {
  return {
    id: product.id,
    title: product.title,
    category: product.category,
    kind: product.kind,
    icon: product.icon,
    unit: product.unit,
    forWhom: product.forWhom,
    price: product.price,
  };
}

const initialState = {
  items: readStoredCartItems(),
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem(state, action) {
      const payload = action.payload ?? {};
      const product = payload.product ?? payload;
      if (!product?.id) return;

      const amount = clampQuantity(payload.quantity ?? 1);
      const snapshot = productToCartItem(product);
      const existing = state.items.find((item) => item.id === product.id);

      if (existing) {
        Object.assign(existing, snapshot);
        existing.quantity = Math.min(MAX_QUANTITY, existing.quantity + amount);
      } else {
        state.items.push({ ...snapshot, quantity: amount });
      }
    },

    increase(state, action) {
      const item = state.items.find((entry) => entry.id === action.payload);
      if (item) item.quantity = Math.min(MAX_QUANTITY, item.quantity + 1);
    },

    decrease(state, action) {
      const item = state.items.find((entry) => entry.id === action.payload);
      if (item) item.quantity = Math.max(1, item.quantity - 1);
    },

    setQuantity(state, action) {
      const { id, quantity } = action.payload ?? {};
      const item = state.items.find((entry) => entry.id === id);
      if (item) item.quantity = clampQuantity(quantity);
    },

    removeItem(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },

    clear(state) {
      state.items = [];
    },
  },
});

export const { addItem, increase, decrease, setQuantity, removeItem, clear } =
  cartSlice.actions;

export default cartSlice.reducer;
