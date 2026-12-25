/**
 * Склонение существительных после числительных.
 * pluralize(2, 'год', 'года', 'лет') -> 'года'.
 */
export function pluralize(count, one, few, many) {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

/**
 * Возраст хранится в месяцах, а показывается по-человечески.
 * 9 -> «9 месяцев», 14 -> «1 год 2 месяца», 42 -> «3 года 6 месяцев».
 */
export function formatAge(ageMonths) {
  if (!Number.isFinite(ageMonths) || ageMonths <= 0) return 'Возраст не указан';

  const months = Math.round(ageMonths);

  if (months < 12) {
    return `${months} ${pluralize(months, 'месяц', 'месяца', 'месяцев')}`;
  }

  const years = Math.floor(months / 12);
  const rest = months % 12;
  const yearsLabel = `${years} ${pluralize(years, 'год', 'года', 'лет')}`;

  if (rest === 0) return yearsLabel;

  return `${yearsLabel} ${rest} ${pluralize(rest, 'месяц', 'месяца', 'месяцев')}`;
}
