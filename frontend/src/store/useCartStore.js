import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const MAX_QUANTITY = 99;

function clampQuantity(value, fallback = 1) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.min(MAX_QUANTITY, Math.max(1, Math.round(numeric)));
}

/**
 * Корзина мини-магазина помощи.
 *
 * Хранится в localStorage (`lapadoma:shop-cart`), поэтому не пропадает
 * при перезагрузке или переходе на другую страницу. В localStorage
 * попадают только товары и количество, без функций стора.
 */
export const useCartStore = create(
  persist(
    (set) => ({
      items: [],

      addItem: (product, quantity = 1) =>
        set((state) => {
          const amount = clampQuantity(quantity);
          const existing = state.items.find((item) => item.id === product.id);

          if (existing) {
            return {
              items: state.items.map((item) =>
                item.id === product.id
                  ? {
                      ...item,
                      quantity: Math.min(MAX_QUANTITY, item.quantity + amount),
                    }
                  : item,
              ),
            };
          }

          return {
            items: [
              ...state.items,
              {
                id: product.id,
                title: product.title,
                category: product.category,
                kind: product.kind,
                icon: product.icon,
                unit: product.unit,
                forWhom: product.forWhom,
                price: product.price,
                quantity: amount,
              },
            ],
          };
        }),

      increase: (id) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id
              ? { ...item, quantity: Math.min(MAX_QUANTITY, item.quantity + 1) }
              : item,
          ),
        })),

      decrease: (id) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id
              ? { ...item, quantity: Math.max(1, item.quantity - 1) }
              : item,
          ),
        })),

      setQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, quantity: clampQuantity(quantity) } : item,
          ),
        })),

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),

      clear: () => set({ items: [] }),
    }),
    {
      name: 'lapadoma:shop-cart',
      version: 1,
      partialize: (state) => ({ items: state.items }),
    },
  ),
);
