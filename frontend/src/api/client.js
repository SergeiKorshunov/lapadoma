/**
 * HTTP-клиент для общения с Express API.
 *
 * JWT хранится в localStorage (выбор для учебного проекта).
 * На Шаге 4+/production стоит рассмотреть httpOnly-cookie — тогда токен
 * будет недоступен JavaScript и защита от XSS станет выше.
 */

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api'
).replace(/\/$/, '');

const TOKEN_KEY = 'lapadoma:token';

export class ApiError extends Error {
  constructor(message, { field = null, status = 0 } = {}) {
    super(message);
    this.name = 'ApiError';
    this.field = field;
    this.status = status;
  }
}

export function getToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    throw new ApiError('Не удалось сохранить сессию: браузер запретил localStorage.');
  }
}

export function clearToken() {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Если localStorage недоступен, просто игнорируем: пользователь всё равно выйдет из UI.
  }
}

/**
 * Универсальный запрос к API.
 * @param {string} path — путь без /api, например '/animals'
 * @param {object} options — method, body, auth (добавлять ли Authorization)
 */
export async function apiRequest(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { Accept: 'application/json' };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      'Не удалось связаться с сервером. Проверьте, что backend запущен, и попробуйте снова.',
    );
  }

  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    throw new ApiError(
      data?.message ?? `Сервер ответил ошибкой ${response.status}. Попробуйте ещё раз.`,
      { field: data?.field, status: response.status },
    );
  }

  return data;
}

export { API_BASE_URL, TOKEN_KEY };
