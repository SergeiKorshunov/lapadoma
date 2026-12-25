import { AVITO_CATEGORIES, getAvitoSearchUrls } from '../config/avito.js';
import { avitoEnv } from '../config/env.js';

/**
 * Печатает готовые ссылки для настройки поиска в Apify Task.
 * Запуск: npm run avito:queries
 */
console.log(`Регион: ${avitoEnv.regionName} (${avitoEnv.regionSlug})`);
console.log(`Категории: ${AVITO_CATEGORIES.map((item) => item.label).join(', ')}\n`);

for (const { category, query, url } of getAvitoSearchUrls()) {
  console.log(`[${category.label}] ${query}`);
  console.log(url);
  console.log('');
}
