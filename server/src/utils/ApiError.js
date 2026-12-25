/**
 * Ошибка прикладного уровня с HTTP-статусом.
 * field — имя поля формы, к которому относится ошибка (если есть).
 * Фронтенд использует field, чтобы показать сообщение под нужным input.
 */
export class ApiError extends Error {
  constructor(status, message, field) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.field = field;
  }
}
