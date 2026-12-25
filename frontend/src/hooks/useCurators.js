import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCurators as fetchCuratorsThunk } from '@/store/slices/curatorsSlice';

/** Кастомный хук для кураторов из Redux. */
export function useCurators({ autoFetch = true } = {}) {
  const dispatch = useDispatch();
  const curators = useSelector((state) => state.curators.curators);
  const status = useSelector((state) => state.curators.status);
  const error = useSelector((state) => state.curators.error);

  useEffect(() => {
    if (autoFetch && status === 'idle') dispatch(fetchCuratorsThunk());
  }, [autoFetch, dispatch, status]);

  return {
    curators,
    status,
    error,
    isLoading: status === 'loading',
    isReady: status === 'ready',
    refetch: () => dispatch(fetchCuratorsThunk()),
  };
}
