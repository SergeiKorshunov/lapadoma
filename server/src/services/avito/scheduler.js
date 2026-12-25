import cron from 'node-cron';
import { avitoEnv } from '../../config/env.js';
import { syncAvitoListings } from './syncService.js';

/**
 * Запускает периодическую синхронизацию по cron-выражению.
 * По умолчанию — раз в двое суток в 10:00 по Москве (значение задаётся
 * переменной AVITO_SYNC_CRON).
 *
 * При ошибке запуск не роняет сервер: ошибка пишется в лог,
 * а сайт продолжает показывать последние успешно собранные объявления.
 */
export function startAvitoScheduler() {
  if (!avitoEnv.scheduleEnabled) {
    console.log('Планировщик Авито выключен (AVITO_SCHEDULE_ENABLED=false).');
    return null;
  }

  if (
    avitoEnv.provider === 'apify' &&
    (!avitoEnv.apifyToken || avitoEnv.apifyTaskIds.length === 0)
  ) {
    console.warn(
      'Планировщик Авито не запущен: для режима apify нужны AVITO_APIFY_TOKEN и AVITO_APIFY_TASK_IDS.',
    );
    return null;
  }

  if (!cron.validate(avitoEnv.cron)) {
    console.error(`Планировщик Авито не запущен: некорректное выражение AVITO_SYNC_CRON «${avitoEnv.cron}».`);
    return null;
  }

  const task = cron.schedule(
    avitoEnv.cron,
    async () => {
      console.log(`[${new Date().toISOString()}] Плановый запуск синхронизации Авито…`);
      try {
        await syncAvitoListings();
      } catch (error) {
        console.error('Плановая синхронизация Авито завершилась ошибкой:', error.message);
      }
    },
    { timezone: avitoEnv.scheduleTimezone },
  );

  console.log(
    `Планировщик Авито запущен: «${avitoEnv.cron}» (${avitoEnv.scheduleTimezone}), режим ${avitoEnv.provider}.`,
  );

  return task;
}
