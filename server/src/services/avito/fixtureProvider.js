import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const FIXTURE_PATH = fileURLToPath(
  new URL('./fixtures/listings.json', import.meta.url),
);

/**
 * Fixture-провайдер читает заранее заготовленные карточки из JSON.
 * Он не обращается к Авито и Apify: нужен для локальной разработки,
 * автотестов и защиты проекта, когда внешний сервис недоступен.
 */
export async function fetchFixtureListings() {
  const raw = JSON.parse(await readFile(FIXTURE_PATH, 'utf8'));

  if (!Array.isArray(raw)) {
    throw new Error('Fixture-файл должен содержать массив объявлений');
  }

  return {
    items: raw,
    meta: { provider: 'fixture', taskId: null, runId: null },
  };
}
