import { useEffect } from 'react';
import { useCuratorsStore } from '@/store/useCuratorsStore';

/**
 * Кастомный хук для кураторов из API.
 * Возвращает список, статус загрузки, ошибку и функцию повтора.
 */
export function useCurators({ autoFetch = true } = {}) {
  const curators = useCuratorsStore((state) => state.curators);
  const status = useCuratorsStore((state) => state.status);
  const error = useCuratorsStore((state) => state.error);
  const fetchCurators = useCuratorsStore((state) => state.fetchCurators);

  useEffect(() => {
    if (autoFetch && status === 'idle') fetchCurators();
  }, [autoFetch, fetchCurators, status]);

  return {
    curators,
    status,
    error,
    isLoading: status === 'loading',
    isReady: status === 'ready',
    refetch: fetchCurators,
  };
}
