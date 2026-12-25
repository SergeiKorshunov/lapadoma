import { useCallback, useEffect, useState } from 'react';
import { fetchAdminOrders } from '@/api/shelterApi';

/** Все заказы для защищённой админ-страницы. */
export function useAdminOrders() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | loading | ready | error
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setStatus('loading');
    setError(null);

    try {
      const nextOrders = await fetchAdminOrders();
      setOrders(nextOrders);
      setStatus('ready');
    } catch (requestError) {
      setStatus('error');
      setError(
        requestError?.message ||
          'Не удалось загрузить заказы. Попробуйте ещё раз.',
      );
    }
  }, []);

  useEffect(() => {
    if (status === 'idle') load();
  }, [load, status]);

  return {
    orders,
    status,
    error,
    isLoading: status === 'idle' || status === 'loading',
    isReady: status === 'ready',
    refetch: load,
  };
}
