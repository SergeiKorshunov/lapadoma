import { create } from 'zustand';
import { fetchAvitoListings } from '@/api/shelterApi';

/**
 * Объявления Авито из отдельной коллекции MongoDB.
 * Они показываются в общем каталоге вместе с животными приюта,
 * но имеют источник 'avito' и ссылку на оригинальное объявление.
 */
export const useExternalListingsStore = create((set, get) => ({
  listings: [],
  provider: 'fixture',
  isDemo: false,
  status: 'idle', // idle | loading | ready | error
  error: null,

  fetchListings: async () => {
    const { status } = get();
    if (status === 'loading' || status === 'ready') return;

    set({ status: 'loading', error: null });

    try {
      const { listings, provider, isDemo } = await fetchAvitoListings();
      set({ listings, provider, isDemo, status: 'ready' });
    } catch (error) {
      set({
        status: 'error',
        error:
          error?.message ||
          'Не удалось загрузить объявления Авито. Проверьте, что синхронизация настроена.',
      });
    }
  },
}));
