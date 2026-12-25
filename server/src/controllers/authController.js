import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { serializeUser } from '../utils/serializers.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function createToken(user) {
  return jwt.sign({ sub: user._id.toString() }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

function validateRegisterInput(body = {}) {
  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim().toLowerCase();
  const password = String(body.password ?? '');

  if (!name) throw new ApiError(400, 'Введите имя', 'name');
  if (name.length < 2) {
    throw new ApiError(400, 'Имя должно содержать минимум 2 символа', 'name');
  }
  if (name.length > 50) {
    throw new ApiError(400, 'Имя слишком длинное — максимум 50 символов', 'name');
  }

  if (!email) throw new ApiError(400, 'Введите email', 'email');
  if (!EMAIL_PATTERN.test(email)) {
    throw new ApiError(400, 'Проверьте формат email, например name@example.com', 'email');
  }

  if (!password) throw new ApiError(400, 'Придумайте пароль', 'password');
  if (password.length < 6) {
    throw new ApiError(400, 'Пароль должен быть не короче 6 символов', 'password');
  }
  if (password.length > 72) {
    throw new ApiError(400, 'Пароль слишком длинный — максимум 72 символа', 'password');
  }

  return { name, email, password };
}

/** POST /api/auth/register — создать пользователя и сразу выдать JWT. */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = validateRegisterInput(req.body);

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'Пользователь с таким email уже зарегистрирован', 'email');
  }

  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
  const user = await User.create({ name, email, passwordHash });

  res.status(201).json({
    user: serializeUser(user),
    token: createToken(user),
  });
});

/** POST /api/auth/login — проверить email/пароль и вернуть JWT. */
export const login = asyncHandler(async (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');

  if (!email) throw new ApiError(400, 'Введите email', 'email');
  if (!EMAIL_PATTERN.test(email)) {
    throw new ApiError(400, 'Проверьте формат email, например name@example.com', 'email');
  }
  if (!password) throw new ApiError(400, 'Введите пароль', 'password');

  // passwordHash по умолчанию скрыт (select: false), поэтому запрашиваем его явно.
  const user = await User.findOne({ email }).select('+passwordHash');
  const isValid = user ? await user.comparePassword(password) : false;

  if (!isValid) {
    throw new ApiError(401, 'Неверный email или пароль', 'password');
  }

  res.json({
    user: serializeUser(user),
    token: createToken(user),
  });
});

/** GET /api/auth/me — вернуть текущего пользователя по JWT. */
export const me = asyncHandler(async (req, res) => {
  res.json({ user: serializeUser(req.user) });
});
