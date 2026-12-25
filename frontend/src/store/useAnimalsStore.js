import { create } from 'zustand';
import {
  createAnimal,
  deleteAnimal,
  fetchAnimals,
  updateAnimal,
} from '@/api/shelterApi';

/**
 * Глобальное состояние животных (Zustand) — единый источник правды для
 * главной, карточки питомца и личного кабинета.
 *
 * Стор не знает, как устроен сервер: сегодня это Express + MongoDB.
 * Авторизацию (JWT) и проверку владельца выполняет backend, а ошибки
 * приходят сюда в едином формате ApiError.
 */
export const useAnimalsStore = create((set, get) => ({
  animals: [],
  status: 'idle', // idle | loading | ready | error
  error: null,

  fetchAnimals: async () => {
    const { status } = get();
    if (status === 'loading' || status === 'ready') return;

    set({ status: 'loading', error: null });

    try {
      const animals = await fetchAnimals();
      set({ animals, status: 'ready' });
    } catch (error) {
      set({
        status: 'error',
        error: error?.message || 'Не удалось загрузить список питомцев',
      });
    }
  },

  /** Создать объявление. Владелец определяется на сервере по JWT. */
  addAnimal: async (payload) => {
    const created = await createAnimal(payload);
    set((state) => ({ animals: [created, ...state.animals] }));
    return created;
  },

  /** Обновить своё объявление. Сервер проверит, что оно принадлежит пользователю. */
  updateAnimal: async (animalId, payload) => {
    const updated = await updateAnimal(animalId, payload);
    set((state) => ({
      animals: state.animals.map((animal) =>
        animal.id === animalId ? updated : animal,
      ),
    }));
    return updated;
  },

  /** Удалить своё объявление. */
  deleteAnimal: async (animalId) => {
    await deleteAnimal(animalId);
    set((state) => ({
      animals: state.animals.filter((animal) => animal.id !== animalId),
    }));
    return animalId;
  },
}));
