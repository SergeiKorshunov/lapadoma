/** GET /api/health — быстрая проверка доступности API. */
export function healthCheck(_req, res) {
  res.json({
    ok: true,
    service: 'lapadoma-api',
    time: new Date().toISOString(),
  });
}
