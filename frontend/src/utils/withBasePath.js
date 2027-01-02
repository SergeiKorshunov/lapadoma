/**
 * Преобразует путь к файлу из public в путь с учётом base URL.
 *
 * На Render сайт открывается из корня: /images/animals/luna.svg.
 * На GitHub Pages сайт лежит в /lapadoma/: /lapadoma/images/animals/luna.svg.
 * Внешние ссылки и data-URL не меняем.
 */
const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '');

export function withBasePath(source) {
  if (!source || typeof source !== 'string') return source;
  if (!source.startsWith('/')) return source;
  if (source.startsWith('//')) return source;
  if (!BASE_PATH) return source;
  if (source === BASE_PATH || source.startsWith(`${BASE_PATH}/`)) {
    return source;
  }

  return `${BASE_PATH}${source}`;
}
