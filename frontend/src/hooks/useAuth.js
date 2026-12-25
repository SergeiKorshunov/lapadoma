import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearToken } from '@/api/client';
import {
  login as loginThunk,
  logout as logoutAction,
  register as registerThunk,
} from '@/store/slices/authSlice';

/**
 * Кастомный хук авторизации поверх Redux Toolkit.
 * Скрывает от компонентов селекторы и dispatch, возвращая привычный API.
 */
export function useAuth() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  const login = useCallback(
    (credentials) => dispatch(loginThunk(credentials)).unwrap(),
    [dispatch],
  );

  const register = useCallback(
    (payload) => dispatch(registerThunk(payload)).unwrap(),
    [dispatch],
  );

  const logout = useCallback(() => {
    clearToken();
    dispatch(logoutAction());
  }, [dispatch]);

  return {
    user,
    isAuthenticated: Boolean(user),
    isAdmin: Boolean(user?.isAdmin),
    login,
    register,
    logout,
  };
}
