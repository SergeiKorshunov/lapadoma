/**
 * Оборачивает async-контроллер, чтобы отклонённый Promise попал
 * в единый error-middleware Express.
 */
export function asyncHandler(handler) {
  return function wrappedHandler(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}
