# Чек-лист диплома: требования и где они реализованы

Проверка по списку из задания: **Frontend 1–9** и **Backend 1–5**.  
Итог: **все 14 пунктов закрыты**. Дополнительно (сверх списка) реализованы фильтры, пагинация, роли владельца, объявления Авито через Apify, планировщик, загрузка внешних данных и карта на Яндекс.Картах.

## Сводка

| Блок | Пункты | Статус |
| --- | --- | --- |
| Frontend | 1–9 | ✅ 9/9 |
| Backend | 1–5 | ✅ 5/5 |
| Дополнительно | Авито/Apify, карта Яндекс, фильтры, пагинация, ownership | ✅ сверх задания |

> Уточнение по формулировке: «Форма отправки» в проекте — это форма **отправки объявления** (создание и редактирование питомца), а также формы входа и регистрации. Отдельной формы обратной связи «написать администратору» нет. Если преподаватель имел в виду именно контактную форму — это единственный возможный пробел, который стоит уточнить.

## Frontend-часть

### 1. Вывод списка элементов — ✅

Список животных и объявлений Авито выводится на главной странице:

- [HomePage.jsx](../frontend/src/pages/HomePage/HomePage.jsx#L159-L168) получает `paginatedAnimals` из хука фильтров и передаёт массив в `AnimalGrid`.
- [AnimalGrid.jsx](../frontend/src/components/animals/AnimalGrid/AnimalGrid.jsx#L6-L18) проходит по массиву и выбирает нужную карточку: для животного приюта — `AnimalCard`, для Авито — `ExternalListingCard`.
- [AnimalCard.jsx](../frontend/src/components/animals/AnimalCard/AnimalCard.jsx#L22-L78) выводит фото, имя, породу, возраст, город, куратора и цену/статус.

Пример:

```jsx
<AnimalGrid animals={paginatedAnimals} />
```

Наглядно: [главная страница с каталогом](preview-home.png).

### 2. Форма отправки — ✅

Реализованы формы с валидацией и отправкой на backend:

- [AnimalForm.jsx](../frontend/src/components/animals/AnimalForm/AnimalForm.jsx#L126-L154) — форма питомца: значения, ошибки, `isSubmitting` и отправка через `useForm`.
- [AnimalForm.jsx](../frontend/src/components/animals/AnimalForm/AnimalForm.jsx#L154-L374) — поля клички, вида, породы, пола, возраста, города, куратора, фото, описания, характера, вакцинации и стерилизации.
- [AddAnimalPage.jsx](../frontend/src/pages/AddAnimalPage/AddAnimalPage.jsx#L33-L37) — отправка нового объявления.
- [EditAnimalPage.jsx](../frontend/src/pages/EditAnimalPage/EditAnimalPage.jsx#L102-L108) — та же форма в режиме редактирования.
- [LoginPage.jsx](../frontend/src/pages/LoginPage/LoginPage.jsx#L88-L142) и [RegisterPage.jsx](../frontend/src/pages/RegisterPage/RegisterPage.jsx#L93-L181) — формы входа и регистрации.

Пример:

```jsx
const { values, handleChange, handleSubmit, getError } = useForm({
  initialValues,
  validate: validateAnimal,
  onSubmit: async (formValues) => { /* POST или PUT */ },
});
```

Наглядно: [форма добавления питомца](preview-add.png).

### 3. Страницы (включая страницу одного элемента и приватные) — ✅

Все маршруты описаны в [router.jsx](../frontend/src/app/router.jsx#L33-L56):

- `/` — главная;
- `/animals/:animalId` — страница одного питомца;
- `/curators` — кураторы;
- `/map` — карта животных и объявлений по городам Крыма;
- `/login`, `/register` — вход и регистрация;
- `/account` — личный кабинет;
- `/account/animals/new` — добавление;
- `/account/animals/:animalId/edit` — редактирование;
- `*` — страница 404.

Страница одного элемента использует параметр маршрута в [AnimalPage.jsx](../frontend/src/pages/AnimalPage/AnimalPage.jsx#L33-L37). Приватные страницы обёрнуты в [PrivateRoute.jsx](../frontend/src/components/routing/PrivateRoute/PrivateRoute.jsx#L10-L18): без входа пользователь перенаправляется на `/login`, а исходный адрес сохраняется, чтобы вернуться после входа.

Наглядно: [страница питомца](preview-animal.png), [личный кабинет](preview-account.png), [карта](preview-map.png).

### 4. Библиотека для управления состоянием — ✅

Используется **Redux Toolkit**. Store собирается в [store.js](../frontend/src/store/store.js), а состояние разделено на slices в [store/slices](../frontend/src/store/slices):

- [authSlice.js](../frontend/src/store/slices/authSlice.js) — текущий пользователь, восстановление сессии, вход, регистрация и выход.
- [animalsSlice.js](../frontend/src/store/slices/animalsSlice.js) — список животных и CRUD-действия.
- [curatorsSlice.js](../frontend/src/store/slices/curatorsSlice.js) — кураторы из API.
- [externalListingsSlice.js](../frontend/src/store/slices/externalListingsSlice.js) — объявления Авито.
- [shopProductsSlice.js](../frontend/src/store/slices/shopProductsSlice.js) — товары и услуги мини-магазина.
- [cartSlice.js](../frontend/src/store/slices/cartSlice.js) — корзина с сохранением в `localStorage`.
- [themeSlice.js](../frontend/src/store/slices/themeSlice.js) — дневная и ночная тема.
- [ordersSlice.js](../frontend/src/store/slices/ordersSlice.js) — заказы пользователя и все заказы для админ-панели.

Компоненты получают данные через `useSelector` и отправляют действия через `useDispatch`, а асинхронные запросы оформлены с помощью `createAsyncThunk`. Провайдер Redux подключён в [main.jsx](../frontend/src/main.jsx), кастомные хуки (`useAuth`, `useAnimals`, `useCurators` и другие) остались удобной обёрткой над Redux.

Пример:

```js
export const fetchAnimals = createAsyncThunk(
  'animals/fetch',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchAnimalsApi();
    } catch (error) {
      return rejectWithValue(toRejectedPayload(error, 'Ошибка загрузки'));
    }
  },
);
```

### 5. Редактирование элементов — ✅

- Интерфейс: [EditAnimalPage.jsx](../frontend/src/pages/EditAnimalPage/EditAnimalPage.jsx#L32-L82) берёт питомца по `animalId`, подставляет значения в `AnimalForm` и вызывает `updateAnimal`.
- Фронтенд-API: [shelterApi.js](../frontend/src/api/shelterApi.js#L56-L62) отправляет `PUT /animals/:id`.
- Сервер: [animalsController.js](../server/src/controllers/animalsController.js#L116-L139) обновляет запись и проверяет владельца через `ensureOwner` ([строки 66–70](../server/src/controllers/animalsController.js#L66-L70)).
- Маршрут: [animalsRoutes.js](../server/src/routes/animalsRoutes.js#L18-L23) принимает `PUT` и `PATCH`.

Пример запроса:

```http
PUT /api/animals/<id>
Authorization: Bearer <JWT>
Content-Type: application/json

{ "name": "Новое имя" }
```

### 6. Удаление элементов — ✅

- Кнопка удаления есть только у своих объявлений в [AccountAnimalCard.jsx](../frontend/src/components/animals/AccountAnimalCard/AccountAnimalCard.jsx#L46-L64).
- [AccountPage.jsx](../frontend/src/pages/AccountPage/AccountPage.jsx#L62-L80) вызывает `deleteAnimal` и показывает уведомление.
- Подтверждение — общий компонент [ConfirmDialog](../frontend/src/components/ui/ConfirmDialog/ConfirmDialog.jsx).
- На сервере [deleteAnimal](../server/src/controllers/animalsController.js#L141-L152) проверяет владельца и удаляет документ; маршрут `DELETE` — в [animalsRoutes.js](../server/src/routes/animalsRoutes.js#L18-L23).

Пример:

```js
await deleteAnimal(animal.id); // DELETE /api/animals/:id
```

### 7. Кастомные хуки — ✅ (желательно)

В проекте не один, а несколько кастомных хуков:

- [useForm.js](../frontend/src/hooks/useForm.js#L14-L118) — значения, ошибки, touched-состояние, `isSubmitting`, фокус на ошибке; используется в формах входа, регистрации и питомца.
- [useAnimalFilters.js](../frontend/src/hooks/useAnimalFilters.js#L30-L98) — фильтры, объединение приюта и Авито, пагинация, состояние в URL.
- [useAnimals.js](../frontend/src/hooks/useAnimals.js#L19-L42) — удобный доступ к стору животных.
- [useAuth.js](../frontend/src/hooks/useAuth.js#L8-L20) — `user`, `isAuthenticated`, `login`, `register`, `logout`.
- [useCurators.js](../frontend/src/hooks/useCurators.js#L8-L25), [useCurator.js](../frontend/src/hooks/useCurator.js#L10-L15), [useExternalListings.js](../frontend/src/hooks/useExternalListings.js#L5-L27).

### 8. Loader — ✅

Компонент [Loader.jsx](../frontend/src/components/ui/Loader/Loader.jsx#L11-L23) используется:

- при стартовой загрузке приложения — [AppBootstrap.jsx](../frontend/src/app/AppBootstrap.jsx#L62-L68);
- при загрузке каталога — [HomePage.jsx](../frontend/src/pages/HomePage/HomePage.jsx#L133);
- при загрузке анкеты — [AnimalPage.jsx](../frontend/src/pages/AnimalPage/AnimalPage.jsx#L39-L46);
- в кнопках — как встроенный спиннер [Button.jsx](../frontend/src/components/ui/Button/Button.jsx#L46-L51).

У него есть `role="status"`, `aria-live="polite"` и размеры `sm/md/lg`.

### 9. Базовые компоненты — ✅

Библиотека UI-компонентов собрана в [components/ui/index.js](../frontend/src/components/ui/index.js#L1-L12):

- [Input.jsx](../frontend/src/components/ui/Input/Input.jsx#L14-L79) — единое поле для `input`, `textarea`, `select`: label, hint, error, icon, `aria-invalid`, `aria-describedby`;
- [Button.jsx](../frontend/src/components/ui/Button/Button.jsx#L12-L54) — варианты, размеры, иконки, состояние загрузки;
- `Checkbox`, `Card`, `Loader`, `Breadcrumbs`, `CuratorMark`, `AvitoBadge`, `AnimalImage`, `ErrorState`, `Pagination`, `ConfirmDialog`.

Это самостоятельные компоненты с пропсами, а не копипаст разметки по страницам.

## Backend-часть

### 1. Использование Express.js — ✅

- [app.js](../server/src/app.js#L10-L45) создаёт Express-приложение, подключает JSON-парсер, CORS, маршруты и обработчики 404/ошибок.
- [server.js](../server/src/server.js#L33-L38) запускает сервер на порту из `server/.env`.
- В зависимостях — `express` (см. [server/package.json](../server/package.json#L21-L29)).

### 2. Все виды запросов (CRUD) — ✅

Маршруты животных в [animalsRoutes.js](../server/src/routes/animalsRoutes.js#L13-L23):

| Метод | Путь | Действие |
| --- | --- | --- |
| `GET` | `/api/animals` | список |
| `GET` | `/api/animals/:id` | один питомец |
| `POST` | `/api/animals` | создание |
| `PUT` | `/api/animals/:id` | полное обновление |
| `PATCH` | `/api/animals/:id` | частичное обновление |
| `DELETE` | `/api/animals/:id` | удаление |

Контроллеры — [animalsController.js](../server/src/controllers/animalsController.js#L72-L152). Фронтенд использует те же операции через [shelterApi.js](../frontend/src/api/shelterApi.js#L50-L66). Дополнительно есть CRUD-подобные auth-маршруты (`register`, `login`, `me`) и чтение кураторов/Авито.

Важно: `ExternalListing` (объявления Авито) и `Curator` — **read-only** для обычного пользователя; редактируются только объявления животных. Это осознанное ограничение, а не забытый CRUD.

Пример:

```js
router
  .route('/')
  .get(listAnimals)
  .post(requireAuth, createAnimal);

router
  .route('/:id')
  .get(getAnimal)
  .put(requireAuth, updateAnimal)
  .patch(requireAuth, updateAnimal)
  .delete(requireAuth, deleteAnimal);
```

### 3. Middleware — ✅

- `cors` — разрешает запросы с frontend-Origin и методы `GET/POST/PUT/PATCH/DELETE` ([app.js](../server/src/app.js#L15-L28)).
- `express.json({ limit: '1mb' })` — разбор JSON-тела ([app.js](../server/src/app.js#L30)).
- [authMiddleware.js](../server/src/middleware/authMiddleware.js#L11-L38) — проверка `Authorization: Bearer <JWT>`, загрузка пользователя в `req.user`.
- [asyncHandler.js](../server/src/utils/asyncHandler.js) — обёртка для async-контроллеров, чтобы ошибки попадали в `next`.
- [errorHandler.js](../server/src/middleware/errorHandler.js#L5-L67) — единый JSON-ответ `{ message, field? }` для `ApiError`, ошибок Mongoose, дублей email, некорректного JSON и неизвестных маршрутов.

Пример подключения:

```js
app.use(cors({ origin: /* ... */ }));
app.use(express.json({ limit: '1mb' }));
app.use('/api/animals', animalsRoutes);
app.use(notFoundHandler);
app.use(errorHandler);
```

### 4. Модели Mongoose — ✅

В [server/src/models](../server/src/models) четыре модели:

| Модель | Что хранит | Схема |
| --- | --- | --- |
| [`Animal`](../server/src/models/Animal.js) | питомца приюта/пользователя, владельца, куратора, фото, описание, возраст, характер | [Animal.js](../server/src/models/Animal.js#L11-L95) |
| [`User`](../server/src/models/User.js) | имя, email, хеш пароля; метод `comparePassword` | [User.js](../server/src/models/User.js#L6-L35) |
| [`Curator`](../server/src/models/Curator.js) | кураторов приюта: цвета, контакты, порядок | [Curator.js](../server/src/models/Curator.js#L5-L30) |
| [`ExternalListing`](../server/src/models/ExternalListing.js) | внешние объявления Авито, ссылки, продавца, дедупликацию | [ExternalListing.js](../server/src/models/ExternalListing.js#L10-L73) |

Есть валидация через схемы (`required`, `enum`, `minlength`, `match`), индексы (в том числе уникальный `{ source, externalId }`) и связь `Animal.curator → Curator`.

Пример из модели `User`:

```js
passwordHash: { type: String, required: true, select: false },
email: { type: String, required: true, unique: true, lowercase: true },
```

### 5. Вход и регистрация — ✅

- Маршруты: [authRoutes.js](../server/src/routes/authRoutes.js#L7-L9) — `POST /register`, `POST /login`, `GET /me`.
- Контроллер: [authController.js](../server/src/controllers/authController.js#L46-L92) — проверка входных данных, `bcrypt.hash`, выдача JWT.
- Модель пользователя хранит только хеш пароля ([User.js](../server/src/models/User.js#L23-L28)).
- Пароль сверяется через `bcrypt.compare` ([User.js](../server/src/models/User.js#L33-L35)).
- Защищённый `GET /auth/me` использует `requireAuth`.
- Frontend: формы [LoginPage.jsx](../frontend/src/pages/LoginPage/LoginPage.jsx#L35-L75), [RegisterPage.jsx](../frontend/src/pages/RegisterPage/RegisterPage.jsx#L51-L80); JWT сохраняется в `localStorage` под ключом `lapadoma:token` ([client.js](../frontend/src/api/client.js#L9-L46)) и подставляется в `Authorization` ([client.js](../frontend/src/api/client.js#L53-L63)).
- Ошибки неверного пароля возвращаются как `401` с сообщением, повторный email — `409`.

## Дополнительно (сверх списка)

- **Шаг 4 — Авито через Apify:** `ExternalListing`, нормализация, задачи Apify, планировщик, объединённый каталог. Это не требуется приведённым списком, но усиливает проект.
- **Карта `/map` на Яндекс.Картах:** маркеры по центрам городов, список животных и объявлений по клику, переходы в анкеты и на Авито, кнопка «Смотреть на карте» из анкеты. Ключ хранится в `frontend/.env` (`VITE_YANDEX_MAPS_API_KEY`), не в коде.
- **Дневной и ночной режим:** кнопка в шапке, Redux-слайс `themeSlice`, сохранение в `lapadoma:theme`, ночная палитра через CSS-переменные и прокручиваемые фоновые иллюстрации: домик с креслом и спящим котиком плюс восемь маленьких историй с питомцами и хозяевами.
- **Фильтры и пагинация:** `useAnimalFilters` + URL-параметры (`?species=cat&city=Симферополь&page=2`).
- **Права владельца:** `ensureOwner` на сервере и `PrivateRoute` на клиенте; чужое объявление изменить нельзя (403).
- **Единая обработка ошибок:** сервер отдаёт `{ message, field? }`, клиент показывает ошибки у конкретного поля.
- **Адаптивный интерфейс:** CSS Modules, брейкпоинты, мобильные карточки.

## Возможные вопросы комиссии и честные ответы

1. **«Где форма отправки?»** — Формы отправки объявления, входа и регистрации есть. Отдельной формы обратной связи нет.
2. **«CRUD для всех сущностей?»** — Полный CRUD реализован для главной сущности — `Animal`. `Curator` и `ExternalListing` намеренно read-only для пользователя.
3. **«Где проверяется владелец?»** — В `ensureOwner` в [animalsController.js](../server/src/controllers/animalsController.js#L66-L70); на клиенте дополнительно приватный маршрут и проверка `ownerId` в [EditAnimalPage.jsx](../frontend/src/pages/EditAnimalPage/EditAnimalPage.jsx#L49-L75).
4. **«Почему JWT в localStorage?»** — Это решение учебного проекта; для production лучше `httpOnly`-cookie и refresh-токены.
5. **«Фото загружаются файлом?»** — Нет, фото хранятся как URL или локальные иллюстрации — так было выбрано в требованиях проекта.
6. **«Есть ли админка?»** — Отдельной админки для кураторов и пользователей нет; это не входило в задание.

## Проверка проекта

Ранее в проекте проверялись:

- `npm run build` фронтенда — без ошибок;
- full-stack UI в headless Chrome — каталог (21 животное приюта + live-объявления Авито), фильтры, поиск, пагинация, адаптивность 320–1440 px;
- карта `/map`: загрузка Яндекс.Карт по ключу, 17 маркеров по городам и посёлкам, клик по маркеру, список карточек и переходы из него, подсветка животного по `?animal=...`, мобильная раскладка;
- API: вход демо-пользователя, `GET /auth/me`, создание/чтение/обновление/удаление животного;
- fixture-режим — 6 демо-объявлений;
- live-режим Apify — 20 сырых объявлений, 10 прошли локальный фильтр.
