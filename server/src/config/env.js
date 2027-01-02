import 'dotenv/config';

const DEFAULT_JWT_SECRET = 'lapadoma-local-dev-secret-change-me';

if (
  process.env.NODE_ENV === 'production' &&
  (!process.env.JWT_SECRET || process.env.JWT_SECRET === DEFAULT_JWT_SECRET)
) {
  throw new Error(
    'В production необходимо задать собственный JWT_SECRET в переменных окружения.',
  );
}

const defaultClientOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
];

// GitHub Pages — зеркало frontend. Даже если CLIENT_ORIGIN на Render задан
// только для onrender-домена, зеркало должно иметь доступ к API.
const GITHUB_PAGES_ORIGIN = 'https://sergeikorshunov.github.io';

const clientOrigins = [
  ...new Set([
    ...(process.env.CLIENT_ORIGIN ?? defaultClientOrigins.join(','))
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    GITHUB_PAGES_ORIGIN,
  ]),
];

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT) || 4000,
  mongoUri: process.env.MONGO_URI ?? 'mongodb://127.0.0.1:27017/lapadoma',
  jwtSecret: process.env.JWT_SECRET ?? DEFAULT_JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 10,
  clientOrigins,
  // Email-адреса администраторов (через запятую). Админ-доступ получает
  // только существующий пользователь с одним из этих адресов.
  adminEmails: (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean),
};

function readBoolean(value, fallback) {
  if (value === undefined || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).trim().toLowerCase());
}

const avitoProvider = process.env.AVITO_PROVIDER === 'apify' ? 'apify' : 'fixture';

function readList(value) {
  return String(value ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

const apifyTaskIds = readList(
  process.env.AVITO_APIFY_TASK_IDS ?? process.env.AVITO_APIFY_TASK_ID ?? process.env.APIFY_TASK_ID,
);

/**
 * Настройки интеграции с Авито.
 *
 * По умолчанию включён fixture-режим: он не ходит во внешний сервис,
 * а читает сохранённые карточки из src/services/avito/fixtures.
 * Для live-режима переключите AVITO_PROVIDER=apify и задайте
 * AVITO_APIFY_TOKEN и AVITO_APIFY_TASK_IDS (можно несколько через запятую).
 */
export const avitoEnv = {
  provider: avitoProvider,
  apifyBaseUrl:
    (process.env.APIFY_API_BASE_URL ?? 'https://api.apify.com/v2').replace(/\/$/, ''),
  apifyToken: (process.env.AVITO_APIFY_TOKEN ?? process.env.APIFY_TOKEN ?? '').trim(),
  apifyTaskIds,
  apifyConcurrency: Math.max(1, Number(process.env.AVITO_APIFY_CONCURRENCY) || 2),
  apifyTimeoutMs: Number(process.env.AVITO_APIFY_TIMEOUT_MS) || 60 * 60 * 1000,
  apifyPollMs: Number(process.env.AVITO_APIFY_POLL_MS) || 5000,
  scheduleEnabled: readBoolean(
    process.env.AVITO_SCHEDULE_ENABLED,
    avitoProvider === 'apify',
  ),
  // По просьбе владельца проекта объявления обновляются раз в двое суток.
  cron: process.env.AVITO_SYNC_CRON ?? '0 10 */2 * *',
  scheduleTimezone: process.env.AVITO_SYNC_TIMEZONE ?? 'Europe/Moscow',
  autoLoadFixture: readBoolean(process.env.AVITO_AUTOLOAD_FIXTURE, true),
  onlyFreeAdoption: readBoolean(process.env.AVITO_ONLY_FREE_ADOPTION, true),
  // Небольшая символическая цена (например, 30–100 ₽) тоже считается «отдам»;
  // дорогие объявления заводчиков отсекаем локально.
  maxAdoptionPrice: Number(process.env.AVITO_MAX_ADOPTION_PRICE ?? 1000) || 0,
  regionName: process.env.AVITO_REGION_NAME ?? 'Республика Крым',
  regionSlug: process.env.AVITO_REGION_SLUG ?? 'respublika_krym',
};

