import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchExternalListings as fetchExternalListingsThunk } from '@/store/slices/externalListingsSlice';

/** Кастомный хук для объявлений Авито из Redux. */
export function useExternalListings({ autoFetch = true } = {}) {
  const dispatch = useDispatch();
  const listings = useSelector((state) => state.externalListings.listings);
  const provider = useSelector((state) => state.externalListings.provider);
  const isDemo = useSelector((state) => state.externalListings.isDemo);
  const status = useSelector((state) => state.externalListings.status);
  const error = useSelector((state) => state.externalListings.error);

  useEffect(() => {
    if (autoFetch && status === 'idle') dispatch(fetchExternalListingsThunk());
  }, [autoFetch, dispatch, status]);

  return {
    listings,
    provider,
    isDemo,
    status,
    error,
    isLoading: status === 'loading',
    isReady: status === 'ready',
    refetch: () => dispatch(fetchExternalListingsThunk()),
  };
}
