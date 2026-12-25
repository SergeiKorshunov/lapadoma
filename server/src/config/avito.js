import { avitoEnv } from './env.js';

/**
 * Что ищем на Авито.
 *
 * Регион «Республика Крым» покрывает объявления всех городов Крыма,
 * включая Севастополь. Города сохраняются из карточки объявления.
 * Сортировка s=104 — «сначала новые»: так проще отлавливать свежие объявления.
 *
 * Список queries оставлен как исходный набор фраз для отдельных задач.
 * Текущие live-задачи в Apify используют категории koshki/sobaki + priceMax,
 * потому что у актора общий лимит maxItems на все поисковые запросы запуска.
 */
export const AVITO_CATEGORIES = [
  {
    species: 'cat',
    slug: 'koshki',
    label: 'Кошки',
    queries: [
      'отдам котенка',
      'котенок бесплатно',
      'кот',
      'кошка',
      'котик',
    ],
  },
  {
    species: 'dog',
    slug: 'sobaki',
    label: 'Собаки',
    queries: [
      'отдам щенка',
      'щенок бесплатно',
      'собака',
      'собачка',
      'пес',
    ],
  },
];

/** Собирает URL поиска Авито с категорией, городом-регионом и ключевой фразой. */
export function buildAvitoSearchUrl(category, query) {
  const url = new URL(
    `https://www.avito.ru/${avitoEnv.regionSlug}/${category.slug}`,
  );

  if (query) url.searchParams.set('q', query);
  url.searchParams.set('s', '104');

  return url.toString();
}

export function getAvitoSearchUrls() {
  return AVITO_CATEGORIES.flatMap((category) =>
    category.queries.map((query) => ({
      category,
      query,
      url: buildAvitoSearchUrl(category, query),
    })),
  );
}
