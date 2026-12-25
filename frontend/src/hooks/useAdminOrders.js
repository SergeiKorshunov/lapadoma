import { useCallback, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminOrders as fetchAdminOrdersThunk } from '@/store/slices/ordersSlice';
import { useAuth } from './useAuth';

/** Все заказы для защищённой админ-страницы. */
export function useAdminOrders() {
  const dispatch = useDispatch();
  const { isAdmin, user } = useAuth();
  const orders = useSelector((state) => state.orders.adminOrders);
  const status = useSelector((state) => state.orders.adminStatus);
  const error = useSelector((state) => state.orders.adminError);
  const loadedForUserRef = useRef(null);

  const load = useCallback(() => {
    dispatch(fetchAdminOrdersThunk());
  }, [dispatch]);

  useEffect(() => {
    if (!isAdmin || !user?.id) return;
    if (loadedForUserRef.current === user.id) return;

    loadedForUserRef.current = user.id;
    load();
  }, [isAdmin, load, user?.id]);

  return {
    orders,
    status,
    error,
    isLoading: status === 'idle' || status === 'loading',
    isReady: status === 'ready',
    refetch: load,
  };
}
