import { create } from 'zustand';
import { clearToken, getToken, setToken } from '@/api/client';
import {
  fetchCurrentUser,
  loginUser,
  registerUser,
} from '@/api/shelterApi';

/**
 * Глобальное состояние авторизации (Zustand).
 *
 * status нужен для начальной загрузки приложения:
 *   idle -> loading -> ready | error
 *
 * JWT хранится в localStorage (ключ lapadoma:token).
 * При старте initialize():
 *  - токена нет  -> пользователь не авторизован, status = ready;
 *  - токен есть  -> GET /api/auth/me; при 401 токен удаляется;
 *  - сервер недоступен -> status = error, AppBootstrap покажет экран ошибки.
 */
export const useAuthStore = create((set, get) => ({
  user: null,
  status: 'idle',
  error: null,

  initialize: async () => {
    const { status } = get();
    if (status === 'loading' || status === 'ready') return;

    set({ status: 'loading', error: null });

    if (!getToken()) {
      set({ user: null, status: 'ready' });
      return;
    }

    try {
      const user = await fetchCurrentUser();
      set({ user, status: 'ready' });
    } catch (error) {
      if (error?.status === 401) {
        // Токен просрочен или недействителен — просто просим войти снова.
        clearToken();
        set({ user: null, status: 'ready' });
      } else {
        set({
          status: 'error',
          error: error?.message || 'Не удалось проверить сессию пользователя',
        });
      }
    }
  },

  login: async (credentials) => {
    const { user, token } = await loginUser(credentials);
    setToken(token);
    set({ user });
    return user;
  },

  register: async (payload) => {
    const { user, token } = await registerUser(payload);
    setToken(token);
    set({ user });
    return user;
  },

  logout: () => {
    clearToken();
    set({ user: null });
  },
}));
