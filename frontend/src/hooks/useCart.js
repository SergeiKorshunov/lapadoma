import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  addItem as addItemAction,
  clear as clearAction,
  decrease as decreaseAction,
  increase as increaseAction,
  removeItem as removeItemAction,
  setQuantity as setQuantityAction,
} from '@/store/slices/cartSlice';

/** Корзина мини-магазина из Redux. */
export function useCart() {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.cart.items);

  const addItem = useCallback(
    (product, quantity = 1) => dispatch(addItemAction({ product, quantity })),
    [dispatch],
  );
  const increase = useCallback((id) => dispatch(increaseAction(id)), [dispatch]);
  const decrease = useCallback((id) => dispatch(decreaseAction(id)), [dispatch]);
  const setQuantity = useCallback(
    (id, quantity) => dispatch(setQuantityAction({ id, quantity })),
    [dispatch],
  );
  const removeItem = useCallback(
    (id) => dispatch(removeItemAction(id)),
    [dispatch],
  );
  const clear = useCallback(() => dispatch(clearAction()), [dispatch]);

  return { items, addItem, increase, decrease, setQuantity, removeItem, clear };
}
