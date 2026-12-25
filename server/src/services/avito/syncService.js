import { avitoEnv } from '../../config/env.js';
import { ExternalListing } from '../../models/ExternalListing.js';
import { fetchApifyListings } from './apifyProvider.js';
import { fetchFixtureListings } from './fixtureProvider.js';
import { normalizeListing } from './normalizeListing.js';

let activeSync = null;

const providerFetchers = {
  fixture: fetchFixtureListings,
  apify: fetchApifyListings,
};

/**
 * Загружает объявления из выбранного провайдера и обновляет коллекцию.
 *
 * Защита от параллельных запусков: если предыдущая синхронизация ещё идёт,
 * второй вызов (например, ручной и по расписанию) получит тот же Promise.
 *
 * @param {{ provider?: 'fixture'|'apify' }} options
 */
export function syncAvitoListings({ provider = avitoEnv.provider } = {}) {
  if (!Object.hasOwn(providerFetchers, provider)) {
    throw new Error(`Неизвестный AVITO_PROVIDER: ${provider}`);
  }

  if (activeSync) {
    console.warn('Синхронизация Авито уже выполняется — повторный запуск пропущен.');
    return activeSync;
  }

  activeSync = runSync(provider).finally(() => {
    activeSync = null;
  });

  return activeSync;
}

async function runSync(provider) {
  const startedAt = Date.now();
  const fetched = await providerFetchers[provider]();
  const now = new Date();

  const normalized = [];
  const seenIds = new Set();

  for (const rawItem of fetched.items ?? []) {
    const item = normalizeListing(rawItem, {
      provider,
      // Fixture-карточки — демонстрационные и уже подготовлены под нашу задачу.
      skipRelevance: provider === 'fixture',
    });

    if (!item) continue;
    if (seenIds.has(item.externalId)) continue;

    seenIds.add(item.externalId);
    normalized.push({
      ...item,
      provider,
      isDemo: provider === 'fixture',
      isActive: true,
      lastSeenAt: now,
    });
  }

  if (normalized.length > 0) {
    const operations = normalized.map((item) => ({
      updateOne: {
        filter: { source: item.source, externalId: item.externalId },
        update: {
          $set: { ...item },
          $setOnInsert: { firstSeenAt: now },
        },
        upsert: true,
      },
    }));

    await ExternalListing.bulkWrite(operations, { ordered: false });
  }

  // Fixture — это полный снимок демо-данных: карточки, которых больше нет
  // в файле, помечаем неактивными. Для Apify-задачи это опасно: она может
  // работать в режиме Only new и возвращать только новые объявления.
  let deactivated = 0;
  if (provider === 'fixture') {
    const result = await ExternalListing.updateMany(
      {
        source: 'avito',
        provider: 'fixture',
        externalId: { $nin: [...seenIds] },
        isActive: true,
      },
      { $set: { isActive: false } },
    );
    deactivated = result.modifiedCount ?? 0;
  }

  const summary = {
    provider,
    fetched: fetched.items?.length ?? 0,
    normalized: normalized.length,
    deactivated,
    durationMs: Date.now() - startedAt,
    meta: fetched.meta ?? {},
  };

  console.log(
    `Синхронизация Авито (${provider}): получено ${summary.fetched}, ` +
      `подходит ${summary.normalized}, снято с публикации ${summary.deactivated}, ` +
      `${summary.durationMs} мс.`,
  );

  return summary;
}

/**
 * Если включён fixture-режим и внешних объявлений ещё нет, заполняем
 * демо-карточки при старте сервера. Это удобно для показа интерфейса,
 * но все такие записи помечены isDemo=true.
 */
export async function ensureFixtureListings() {
  if (avitoEnv.provider !== 'fixture') return null;

  const existing = await ExternalListing.countDocuments({
    source: 'avito',
    provider: 'fixture',
    isActive: true,
  });

  if (existing > 0) return null;
  return syncAvitoListings({ provider: 'fixture' });
}
