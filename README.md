# ЛапаДома — приют для кошек и собак

Учебный проект: сайт приюта, где можно найти питомца, добавить питомца и пристроить животное через личный кабинет.
Имеется интеграция с Авито через Apify, карта и направление пока что только на Крым
Apify Task - обновление раз в двое суток, телефоны не собираются, есть ссылки на объявление и профиль продавца.
Имеются тестовые животные чтобы показать проект. Распределен по городам Крыма, можно посмотреть на представленой карте через АПИ яндекса. так же представлена смена режимов (день/ночь).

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
│   │   ├── store/                # useAuthStore, useAnimalsStore, useCuratorsStore, useExternalListingsStore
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


