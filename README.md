# ЛапаДома — приют для кошек и собак

Учебный проект: сайт приюта, где можно найти питомца, добавить питомца и пристроить животное через личный кабинет.
Имеется интеграция с Авито через Apify, карта и направление пока что только на Крым
Apify Task - обновление раз в двое суток, телефоны не собираются, есть ссылки на объявление и профиль продавца.
Имеются тестовые животные чтобы показать проект. так же представлена смена режимов (день/ночь).

Запуск на локальном компьютере:
Необходимо запустить 2 терминала.
1) cd C:\Users\Сергей\Documents\deepseek-harness\default-workspace\animal-shelter\server
npm run dev
2) cd C:\Users\Сергей\Documents\deepseek-harness\default-workspace\animal-shelter\frontend
npm run dev

Открыть в браузере: http://localhost:5173
так же для работы необходимо установить и подключить Mongo DB Compass.

Режим разработки: 
На сервер изменения попадут только после Гит-коммита и пуша.
cd C:\Users\Сергей\Documents\deepseek-harness\default-workspace\animal-shelter
git status
git add -A
git commit -m "Что изменил"
git push

ВАЖНО!!! Сайт расположен на хостинге "Рендер". Бэкенд засыпает через 10-15мин бездействия. И просыпается до 1 минуты. При первом заходе на страинцу возможно долгое ожидание.

Вариант сайта: https://SergeiKorshunov.github.io/lapadoma/

## Публикация на GitHub Pages

GitHub Pages обслуживает frontend по пути `/lapadoma/`, а данные получает с backend на Render.

```powershell
cd C:\Users\Сергей\Documents\deepseek-harness\default-workspace\animal-shelter\frontend
npm run deploy
```

Команда `npm run deploy`:

- собирает frontend в режиме `gh-pages` с `base: "/lapadoma/"`;
- передаёт React Router `basename: "/lapadoma"`;
- кладёт в сборку `404.html` для прямых ссылок на внутренние страницы;
- берёт `VITE_API_URL` из `frontend/.env.gh-pages` (адрес API Render, не localhost);
- публикует содержимое `dist` в ветку `gh-pages`.

Для Render используется обычная команда `npm run build` — там сайт открывается из корня, поэтому `base` остаётся `/`.

Backend разрешает CORS для `https://sergeikorshunov.github.io`. Для карты на GitHub Pages нужно, чтобы домен `https://sergeikorshunov.github.io` был разрешён в настройках ключа Яндекс.Карт (HTTP Referer).

Структура проекта

```
animal-shelter/
├── README.md
├── docs/
│   ├── step-2-defense.md
│   ├── step-3-defense.md
│   ├── step-4-defense.md
│   └── preview-*.png
├── frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── images/               # животные, заглушки, портреты, avito-icon.svg
│   ├── src/
│   │   ├── api/
│   │   │   ├── client.js         # fetch + JWT + ApiError
│   │   │   └── shelterApi.js     # доменные запросы, включая /avito/listings
│   │   ├── app/                  # AppBootstrap, router
│   │   ├── components/
│   │   │   ├── animals/          # AnimalGrid, AnimalCard, ExternalListingCard, FilterBar…
│   │   │   ├── ui/AvitoBadge/    # бейдж «Из Авито»
│   │   │   └── …
│   │   ├── data/                 # reference, demoAccount (только UI-справочники)
│   │   ├── hooks/                # useForm, useAuth, useAnimals, useCurators, useExternalListings…
│   │   ├── pages/                # Home, Animal, Curators, Login, Register, Account, Add, Edit, NotFound
│   │   ├── store/                # Redux Toolkit: store.js, slices/* (auth, animals, cart…)
│   │   ├── styles/globals.css
│   │   ├── utils/                # фильтры, форматирование, тема куратора
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
└── server/
    ├── .env.example
    ├── package.json
    └── src/
        ├── server.js            # подключение к БД, сид, авто-fixture, планировщик
        ├── app.js               # Express-приложение, CORS, маршруты
        ├── config/              # env, db, constants, avito.js (запросы/регион)
        ├── models/              # User, Animal, Curator, ExternalListing
        ├── middleware/          # requireAuth, errorHandler
        ├── controllers/         # auth, animals, curators, avito
        ├── routes/              # authRoutes, animalsRoutes, curatorsRoutes, avitoRoutes
        ├── services/avito/      # apifyProvider, fixtureProvider, normalizeListing, syncService, scheduler
        │   └── fixtures/        # listings.json — 6 демо-карточек
        ├── scripts/             # syncAvito.js, printAvitoQueries.js
        ├── seed/                # seed.js, runSeed.js, data/*.json
        └── utils/               # ApiError, asyncHandler, serializers
```


