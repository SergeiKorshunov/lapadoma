import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { avitoEnv } from '../config/env.js';
import { syncAvitoListings } from '../services/avito/syncService.js';

/**
 * Ручной запуск синхронизации из командной строки:
 *
 *   npm run avito:sync          — выбранный в .env провайдер
 *   npm run avito:sync:fixture  — демо-карточки из fixtures/listings.json
 *   npm run avito:sync:apify    — задача Apify (нужны токен и task id)
 *   node src/scripts/syncAvito.js --provider=fixture
 */
const providerArg = process.argv
  .find((argument) => argument.startsWith('--provider='))
  ?.slice('--provider='.length);

const provider = providerArg ?? avitoEnv.provider;

if (!['fixture', 'apify'].includes(provider)) {
  console.error(`Неизвестный провайдер «${provider}». Допустимо: fixture или apify.`);
  process.exit(1);
}

try {
  await connectDatabase();
  const result = await syncAvitoListings({ provider });
  console.log('Синхронизация завершена:', JSON.stringify(result));
  await disconnectDatabase();
  process.exit(0);
} catch (error) {
  console.error('Ошибка синхронизации Авито:', error.message);
  try {
    await disconnectDatabase();
  } catch {
    // Игнорируем ошибку повторного отключения.
  }
  process.exit(1);
}
