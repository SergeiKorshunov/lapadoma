import { create } from 'zustand';
import { fetchCurators } from '@/api/shelterApi';

/**
 * Кураторы теперь тоже приходят из MongoDB через GET /api/curators.
 * Цвета, портреты, контакты и порядок хранятся на сервере.
 */
export const useCuratorsStore = create((set, get) => ({
  curators: [],
  status: 'idle', // idle | loading | ready | error
  error: null,

  fetchCurators: async () => {
    const { status } = get();
    if (status === 'loading' || status === 'ready') return;

    set({ status: 'loading', error: null });

    try {
      const curators = await fetchCurators();
      set({ curators, status: 'ready' });
    } catch (error) {
      set({
        status: 'error',
        error: error?.message || 'Не удалось загрузить кураторов',
      });
    }
  },
}));
