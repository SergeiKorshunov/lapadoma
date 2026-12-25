import { useCallback, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyOrders as fetchMyOrdersThunk } from '@/store/slices/ordersSlice';
import { useAuth } from './useAuth';

/** Заказы текущего пользователя для раздела «Мои заказы» в кабинете. */
export function useMyShopOrders() {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useAuth();
  const orders = useSelector((state) => state.orders.myOrders);
  const status = useSelector((state) => state.orders.myStatus);
  const error = useSelector((state) => state.orders.myError);
  const loadedForUserRef = useRef(null);

  const load = useCallback(() => {
    dispatch(fetchMyOrdersThunk());
  }, [dispatch]);

  useEffect(() => {
    if (!isAuthenticated || !user?.id) return;
    if (loadedForUserRef.current === user.id) return;

    loadedForUserRef.current = user.id;
    load();
  }, [isAuthenticated, load, user?.id]);

  return {
    orders,
    status,
    error,
    isLoading: status === 'idle' || status === 'loading',
    isReady: status === 'ready',
    refetch: load,
  };
}
