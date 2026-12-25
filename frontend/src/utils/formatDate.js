const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

/**
 * '2026-11-12' -> «12 ноября 2026 г.»
 */
export function formatDate(isoDate) {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) return '';

  return dateFormatter.format(date);
}
