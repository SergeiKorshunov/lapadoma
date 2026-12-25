import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { isAdminEmail } from '../utils/isAdmin.js';

/** Достаёт JWT из заголовка Authorization: Bearer <token>. */
function readBearerToken(req) {
  const header = req.headers.authorization ?? '';
  if (!header.startsWith('Bearer ')) return '';

  return header.slice('Bearer '.length).trim();
}

/** Проверяет токен и находит пользователя. Бросает ApiError(401). */
async function resolveUserFromToken(token) {
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new ApiError(401, 'Сессия истекла или токен недействителен. Войдите снова.');
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw new ApiError(401, 'Пользователь не найден. Войдите снова.');
  }

  return user;
}

/**
 * Проверяет заголовок Authorization: Bearer <JWT>.
 * При успехе кладёт документ пользователя в req.user.
 */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = readBearerToken(req);

  if (!token) {
    throw new ApiError(401, 'Нужно войти в аккаунт');
  }

  req.user = await resolveUserFromToken(token);
  next();
});

/**
 * Необязательная авторизация: если токен есть и он валиден, req.user
 * заполняется; если токена нет или он просрочен, запрос считается гостевым.
 * Нужна для оформления заказа: гость тоже может купить помощь, а вошедший
 * пользователь получает заказ в разделе «Мои заказы».
 */
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = readBearerToken(req);
  req.user = null;

  if (!token) {
    next();
    return;
  }

  try {
    req.user = await resolveUserFromToken(token);
  } catch (error) {
    // Для необязательной авторизации неверный/просроченный токен — не ошибка
    // оформления заказа, просто заказ будет гостевым.
    if (!(error instanceof ApiError)) throw error;
    req.user = null;
  }

  next();
});

/**
 * Защита административных маршрутов. Использовать после requireAuth.
 * Администратор — это существующий пользователь, чей email указан
 * в переменной окружения ADMIN_EMAILS.
 */
export function requireAdmin(req, _res, next) {
  if (!req.user) {
    next(new ApiError(401, 'Нужно войти в аккаунт'));
    return;
  }

  if (!isAdminEmail(req.user.email)) {
    next(new ApiError(403, 'Доступ только для администратора'));
    return;
  }

  next();
}
