import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Проверяет заголовок Authorization: Bearer <JWT>.
 * При успехе кладёт документ пользователя в req.user.
 */
export const requireAuth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization ?? '';

  if (!header.startsWith('Bearer ')) {
    throw new ApiError(401, 'Нужно войти в аккаунт');
  }

  const token = header.slice('Bearer '.length).trim();

  if (!token) {
    throw new ApiError(401, 'Нужно войти в аккаунт');
  }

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

  req.user = user;
  next();
});
