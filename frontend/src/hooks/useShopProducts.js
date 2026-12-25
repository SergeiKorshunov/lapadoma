import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchShopProducts as fetchShopProductsThunk } from '@/store/slices/shopProductsSlice';

/** Кастомный хук для каталога мини-магазина помощи из Redux. */
export function useShopProducts({ autoFetch = true } = {}) {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.shopProducts.products);
  const paymentMode = useSelector((state) => state.shopProducts.paymentMode);
  const status = useSelector((state) => state.shopProducts.status);
  const error = useSelector((state) => state.shopProducts.error);

  useEffect(() => {
    if (autoFetch && status === 'idle') dispatch(fetchShopProductsThunk());
  }, [autoFetch, dispatch, status]);

  return {
    products,
    paymentMode,
    status,
    error,
    isLoading: status === 'loading',
    isReady: status === 'ready',
    refetch: () => dispatch(fetchShopProductsThunk()),
  };
}
