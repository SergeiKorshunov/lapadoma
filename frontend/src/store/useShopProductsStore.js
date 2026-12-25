import { create } from 'zustand';
import { fetchShopProducts } from '@/api/shelterApi';

/**
 * Каталог помощи из API. Загружается только при входе на страницу «Помогите нам»,
 * а не при старте всего приложения: главной странице магазин не нужен.
 */
export const useShopProductsStore = create((set, get) => ({
  products: [],
  paymentMode: 'demo',
  status: 'idle', // idle | loading | ready | error
  error: null,

  fetchProducts: async () => {
    const { status } = get();
    if (status === 'loading' || status === 'ready') return;

    set({ status: 'loading', error: null });

    try {
      const { products, paymentMode } = await fetchShopProducts();
      set({ products, paymentMode, status: 'ready' });
    } catch (error) {
      set({
        status: 'error',
        error:
          error?.message ||
          'Не удалось загрузить товары помощи. Проверьте, что backend запущен.',
      });
    }
  },
}));
