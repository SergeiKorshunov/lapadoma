let loaderPromise = null;

/**
 * Подключает JavaScript API Яндекс.Карт 2.1 по ключу из frontend/.env.
 * Ключ клиентский, поэтому его не прячем в коде: он приходит из VITE-переменной.
 */
export function loadYandexMaps(apiKey) {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Яндекс.Карты доступны только в браузере'));
  }

  if (window.ymaps) {
    return waitForReady(window.ymaps);
  }

  if (!apiKey) {
    return Promise.reject(
      new Error('Не задан ключ API Яндекс.Карт (VITE_YANDEX_MAPS_API_KEY)'),
    );
  }

  if (loaderPromise) return loaderPromise;

  loaderPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://api-maps.yandex.ru/2.1/?apikey=${encodeURIComponent(
      apiKey,
    )}&lang=ru_RU`;
    script.async = true;
    script.dataset.yandexMaps = 'true';

    script.addEventListener(
      'load',
      () => {
        if (!window.ymaps) {
          reject(new Error('Яндекс.Карты загрузились, но API недоступен'));
          return;
        }
        waitForReady(window.ymaps).then(resolve, reject);
      },
      { once: true },
    );

    script.addEventListener(
      'error',
      () => reject(new Error('Не удалось загрузить карты Яндекса. Проверьте интернет')),
      { once: true },
    );

    document.head.appendChild(script);
  }).catch((error) => {
    loaderPromise = null;
    throw error;
  });

  return loaderPromise;
}

function waitForReady(ymaps) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('Карты Яндекса не инициализировались. Проверьте ключ и его ограничения'));
    }, 20000);

    ymaps.ready(() => {
      clearTimeout(timer);
      resolve(ymaps);
    });
  });
}
