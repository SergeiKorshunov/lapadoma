import { avitoEnv } from '../../config/env.js';

const DATASET_PAGE_SIZE = 1000;
const MAX_DATASET_ITEMS = 5000;
const FINISHED_STATUSES = new Set(['SUCCEEDED', 'FAILED', 'ABORTED', 'TIMED-OUT']);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function describeStatus(data) {
  return `${data?.status ?? 'UNKNOWN'}${data?.statusMessage ? `: ${data.statusMessage}` : ''}`;
}

function taskPath(taskId) {
  // Apify принимает id задачи или пару username/task-name.
  return encodeURIComponent(taskId.replace(/\//g, '~'));
}

/**
 * Запрос к Apify API. Для GET-запросов есть повторные попытки:
 * API периодически отвечает таймаутом или 429, а терять из-за этого
 * завершившийся часовой запуск не хочется.
 * POST не ретраим, чтобы не запустить одну и ту же задачу дважды.
 */
async function apifyRequest(path, { method = 'GET', retries = method === 'GET' ? 3 : 0 } = {}) {
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(`${avitoEnv.apifyBaseUrl}${path}`, {
        method,
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${avitoEnv.apifyToken}`,
        },
        signal: AbortSignal.timeout(60_000),
      });

      let data = null;
      const raw = await response.text();
      if (raw) {
        try {
          data = JSON.parse(raw);
        } catch {
          data = null;
        }
      }

      if (!response.ok) {
        const details = data?.error?.message ?? data?.message ?? `HTTP ${response.status}`;
        const error = new Error(`Apify API вернул ошибку: ${details}`);
        error.status = response.status;

        if (
          [429, 500, 502, 503, 504].includes(response.status) &&
          attempt < retries
        ) {
          lastError = error;
          await sleep(2000 * (attempt + 1));
          continue;
        }

        throw error;
      }

      return data;
    } catch (error) {
      lastError = error;

      // Ошибки 4xx (кроме 429) повторять бессмысленно.
      if (error.status && ![429, 500, 502, 503, 504].includes(error.status)) {
        throw error;
      }

      if (attempt >= retries) throw error;
      await sleep(2000 * (attempt + 1));
    }
  }

  throw lastError;
}

async function fetchAllDatasetItems(datasetId) {
  const items = [];
  let offset = 0;

  while (items.length < MAX_DATASET_ITEMS) {
    const pageSize = Math.min(DATASET_PAGE_SIZE, MAX_DATASET_ITEMS - items.length);
    const data = await apifyRequest(
      `/datasets/${encodeURIComponent(datasetId)}/items?clean=true&format=json&limit=${pageSize}&offset=${offset}`,
    );

    if (!Array.isArray(data)) {
      throw new Error('Apify вернул неожиданный формат данных датасета');
    }

    items.push(...data);
    if (data.length < pageSize) break;
    offset += data.length;
  }

  return items;
}

async function abortRun(runId) {
  try {
    await apifyRequest(`/actor-runs/${encodeURIComponent(runId)}/abort`, {
      method: 'POST',
    });
  } catch {
    // Если остановить запуск не удалось, просто сообщим об исходном таймауте.
  }
}

async function runApifyTask(taskId) {
  const started = await apifyRequest(
    `/actor-tasks/${taskPath(taskId)}/runs`,
    { method: 'POST' },
  );

  let current = started?.data;
  if (!current?.id) throw new Error('Apify не вернул данные запуска Task');

  const deadline = Date.now() + avitoEnv.apifyTimeoutMs;

  while (!FINISHED_STATUSES.has(current.status)) {
    if (Date.now() > deadline) {
      await abortRun(current.id);
      throw new Error(
        `Запуск Task ${taskId} не завершился за ${Math.round(avitoEnv.apifyTimeoutMs / 60000)} мин`,
      );
    }

    await sleep(avitoEnv.apifyPollMs);
    const response = await apifyRequest(`/actor-runs/${encodeURIComponent(current.id)}`);
    current = response?.data;
    if (!current) throw new Error('Apify не вернул статус запуска');
  }

  if (current.status !== 'SUCCEEDED') {
    throw new Error(`Запуск Task ${taskId} завершился неуспешно: ${describeStatus(current)}`);
  }

  if (!current.defaultDatasetId) {
    throw new Error(`У запуска Task ${taskId} нет датасета с результатами`);
  }

  const items = await fetchAllDatasetItems(current.defaultDatasetId);

  return {
    items,
    meta: {
      taskId,
      runId: current.id,
      status: current.status,
      datasetId: current.defaultDatasetId,
      items: items.length,
    },
  };
}

/** Запускает worker-функции с ограничением параллельности. */
async function mapWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let index = 0;

  async function next() {
    while (index < items.length) {
      const currentIndex = index;
      index += 1;

      try {
        results[currentIndex] = {
          status: 'fulfilled',
          value: await worker(items[currentIndex], currentIndex),
        };
      } catch (reason) {
        results[currentIndex] = { status: 'rejected', reason };
      }
    }
  }

  const workerCount = Math.max(1, Math.min(limit, items.length));
  await Promise.all(Array.from({ length: workerCount }, () => next()));
  return results;
}

/**
 * Запускает все настроенные Task в Apify, ждёт окончания и собирает
 * элементы их датасетов. Task в Apify — это сохранённая конфигурация
 * актора: поисковые параметры меняются в Apify Console без правки кода.
 *
 * Несколько Task нужны, например, для отдельных категорий (кошки/собаки):
 * у актора общий лимит maxItems на все поисковые запросы внутри запуска.
 * Ошибка одной Task не должна терять данные остальных, поэтому используется
 * mapWithConcurrency с частичным успехом.
 */
export async function fetchApifyListings() {
  if (!avitoEnv.apifyToken) {
    throw new Error(
      'Не задан AVITO_APIFY_TOKEN. Добавьте токен Apify в server/.env или используйте AVITO_PROVIDER=fixture.',
    );
  }

  if (avitoEnv.apifyTaskIds.length === 0) {
    throw new Error(
      'Не задан AVITO_APIFY_TASK_IDS. Создайте Task в Apify Console и укажите id задач через запятую в server/.env.',
    );
  }

  const results = await mapWithConcurrency(
    avitoEnv.apifyTaskIds,
    avitoEnv.apifyConcurrency,
    runApifyTask,
  );

  const fulfilled = results.filter((result) => result.status === 'fulfilled');
  const rejected = results.filter((result) => result.status === 'rejected');

  for (const failure of rejected) {
    console.warn(`Apify Task завершилась ошибкой: ${failure.reason?.message ?? failure.reason}`);
  }

  if (fulfilled.length === 0) {
    throw new Error(
      `Все Apify Task завершились ошибкой: ${rejected
        .map((failure) => failure.reason?.message ?? String(failure.reason))
        .join('; ')}`,
    );
  }

  return {
    items: fulfilled.flatMap((result) => result.value.items),
    meta: {
      provider: 'apify',
      tasks: fulfilled.map((result) => result.value.meta),
      failedTasks: rejected.length,
    },
  };
}
