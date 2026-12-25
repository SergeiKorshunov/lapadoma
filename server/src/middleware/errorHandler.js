import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

/** Для неизвестного маршрута. */
export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Маршрут ${req.method} ${req.originalUrl} не найден`));
}

/**
 * Единый обработчик ошибок.
 * Возвращает JSON { message, field? } — тот же формат, который ожидает фронтенд.
 */
export function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error);

  // Наша прикладная ошибка.
  if (error instanceof ApiError) {
    return res.status(error.status).json({
      message: error.message,
      ...(error.field ? { field: error.field } : {}),
    });
  }

  // Ошибки валидации Mongoose: отдаём первую как field + message.
  if (error.name === 'ValidationError') {
    const firstError = Object.values(error.errors ?? {})[0];
    return res.status(400).json({
      message: firstError?.message ?? 'Проверьте корректность данных',
      ...(firstError?.path ? { field: firstError.path } : {}),
    });
  }

  // Некорректный ObjectId в параметрах маршрута.
  if (error.name === 'CastError') {
    return res.status(404).json({
      message: 'Объект не найден',
      ...(error.path ? { field: error.path } : {}),
    });
  }

  // Нарушение уникальности (например, повторный email).
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern ?? error.keyValue ?? {})[0] ?? 'email';
    return res.status(409).json({
      message:
        field === 'email'
          ? 'Пользователь с таким email уже зарегистрирован'
          : 'Такая запись уже существует',
      field,
    });
  }

  // Ошибки JSON-парсера Express.
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Некорректный JSON в теле запроса' });
  }

  if (error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Слишком большой объём данных в запросе' });
  }

  if (env.nodeEnv !== 'test') {
    console.error('Необработанная ошибка сервера:', error);
  }

  return res.status(500).json({ message: 'Внутренняя ошибка сервера' });
}
