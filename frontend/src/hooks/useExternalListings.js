import { useEffect } from 'react';
import { useExternalListingsStore } from '@/store/useExternalListingsStore';

/** Кастомный хук для объявлений Авито. */
export function useExternalListings({ autoFetch = true } = {}) {
  const listings = useExternalListingsStore((state) => state.listings);
  const provider = useExternalListingsStore((state) => state.provider);
  const isDemo = useExternalListingsStore((state) => state.isDemo);
  const status = useExternalListingsStore((state) => state.status);
  const error = useExternalListingsStore((state) => state.error);
  const fetchListings = useExternalListingsStore((state) => state.fetchListings);

  useEffect(() => {
    if (autoFetch && status === 'idle') fetchListings();
  }, [autoFetch, fetchListings, status]);

  return {
    listings,
    provider,
    isDemo,
    status,
    error,
    isLoading: status === 'loading',
    isReady: status === 'ready',
    refetch: fetchListings,
  };
}
