import { useEffect } from 'react';
import { useShopProductsStore } from '@/store/useShopProductsStore';

/** Кастомный хук для каталога мини-магазина помощи. */
export function useShopProducts({ autoFetch = true } = {}) {
  const products = useShopProductsStore((state) => state.products);
  const paymentMode = useShopProductsStore((state) => state.paymentMode);
  const status = useShopProductsStore((state) => state.status);
  const error = useShopProductsStore((state) => state.error);
  const fetchProducts = useShopProductsStore((state) => state.fetchProducts);

  useEffect(() => {
    if (autoFetch && status === 'idle') fetchProducts();
  }, [autoFetch, fetchProducts, status]);

  return {
    products,
    paymentMode,
    status,
    error,
    isLoading: status === 'loading',
    isReady: status === 'ready',
    refetch: fetchProducts,
  };
}
