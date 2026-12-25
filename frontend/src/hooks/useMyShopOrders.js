import { useCallback, useEffect, useState } from 'react';
import { fetchMyShopOrders } from '@/api/shelterApi';
import { useAuth } from '@/hooks/useAuth';

/** Заказы текущего пользователя для раздела «Мои заказы» в кабинете. */
export function useMyShopOrders() {
  const { isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | loading | ready | error
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!isAuthenticated) {
      setOrders([]);
      setStatus('ready');
      return;
    }

    setStatus('loading');
    setError(null);

    try {
      const nextOrders = await fetchMyShopOrders();
      setOrders(nextOrders);
      setStatus('ready');
    } catch (requestError) {
      setStatus('error');
      setError(
        requestError?.message ||
          'Не удалось загрузить ваши заказы. Попробуйте ещё раз.',
      );
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated && status === 'idle') load();
  }, [isAuthenticated, load, status]);

  return {
    orders,
    status,
    error,
    isLoading: status === 'idle' || status === 'loading',
    isReady: status === 'ready',
    refetch: load,
  };
}
