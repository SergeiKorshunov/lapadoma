import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase, redactMongoUri } from './config/db.js';
import { avitoEnv, env } from './config/env.js';
import { ensureSeed } from './seed/seed.js';
import { ensureFixtureListings } from './services/avito/syncService.js';
import { startAvitoScheduler } from './services/avito/scheduler.js';

async function start() {
  try {
    await connectDatabase();
    await ensureSeed();

    // В fixture-режиме сразу показываем демо-карточки Авито, если их ещё нет.
    // Все они помечены isDemo=true; после перехода на Apify не показываются.
    if (avitoEnv.provider === 'fixture' && avitoEnv.autoLoadFixture) {
      try {
        const fixtureResult = await ensureFixtureListings();
        if (fixtureResult) {
          console.log(
            `Загружены демо-объявления Авито: ${fixtureResult.normalized} шт.`,
          );
        }
      } catch (error) {
        console.error(
          'Не удалось загрузить fixture-объявления Авито (сервер продолжает работу):',
          error.message,
        );
      }
    }

    startAvitoScheduler();

    const app = createApp();
    const server = app.listen(env.port, () => {
      console.log(`API запущен: http://localhost:${env.port}/api`);
      console.log(`Health-check: http://localhost:${env.port}/api/health`);
      console.log(`Режим Авито: ${avitoEnv.provider}`);
    });

    let isShuttingDown = false;
    const shutdown = (signal) => {
      if (isShuttingDown) return;
      isShuttingDown = true;
      console.log(`\nПолучен ${signal}, закрываем сервер...`);

      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });

      // Страховка: если соединения не закрылись за 5 секунд, выходим всё равно.
      setTimeout(() => process.exit(1), 5000).unref();
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Сервер не запущен:', redactMongoUri(error.message));
    process.exit(1);
  }
}

start();
