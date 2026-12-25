import { useAuthStore } from '@/store/useAuthStore';

/**
 * Кастомный хук авторизации.
 * Скрывает от компонентов Zustand-селекторы и даёт удобный набор:
 * user, isAuthenticated, login, register, logout.
 */
export function useAuth() {
  const user = useAuthStore((state) => state.user);
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const logout = useAuthStore((state) => state.logout);

  return {
    user,
    isAuthenticated: Boolean(user),
    isAdmin: Boolean(user?.isAdmin),
    login,
    register,
    logout,
  };
}
