const rubFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});

/** Форматирует сумму в рублях: 1190 -> «1 190 ₽». */
export function formatRub(amount) {
  const numeric = Number(amount);
  return rubFormatter.format(Number.isFinite(numeric) ? numeric : 0);
}
