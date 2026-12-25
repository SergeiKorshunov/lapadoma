import { useEffect } from 'react';
import { useAnimalsStore } from '@/store/useAnimalsStore';

/**
 * Кастомный хук для работы с питомцами.
 *
 * Возвращает:
 *  - animals       — массив для рендера;
 *  - status        — idle | loading | ready | error;
 *  - isLoading     — удобный флаг для Loader;
 *  - error         — текст ошибки загрузки;
 *  - refetch       — повторить загрузку;
 *  - addAnimal / updateAnimal / deleteAnimal — CRUD-действия стора.
 *
 * Если данные ещё не загружены, хук сам запускает загрузку. В нашем
 * приложении основную загрузку делает AppBootstrap, а этот «страховочный»
 * useEffect пригодится, если стор появится на странице раньше bootstrap.
 */
export function useAnimals({ autoFetch = true } = {}) {
  const animals = useAnimalsStore((state) => state.animals);
  const status = useAnimalsStore((state) => state.status);
  const error = useAnimalsStore((state) => state.error);
  const fetchAnimals = useAnimalsStore((state) => state.fetchAnimals);
  const addAnimal = useAnimalsStore((state) => state.addAnimal);
  const updateAnimal = useAnimalsStore((state) => state.updateAnimal);
  const deleteAnimal = useAnimalsStore((state) => state.deleteAnimal);

  useEffect(() => {
    if (autoFetch && status === 'idle') fetchAnimals();
  }, [autoFetch, fetchAnimals, status]);

  return {
    animals,
    status,
    isLoading: status === 'loading',
    isReady: status === 'ready',
    error,
    refetch: fetchAnimals,
    addAnimal,
    updateAnimal,
    deleteAnimal,
  };
}
