# Шпаргалка к защите Шага 3

> **Обновление Шага 4:** в общий каталог добавлены внешние объявления Авито (fixture/Apify), поэтому число карточек на главной в fixture-режиме — 27, а в live-проверке — 31 (21 животное + 10 объявлений). Авторизация, JWT, CRUD и кураторы не изменились. Актуальная схема объединённого каталога — в [шпаргалке Шага 4](step-4-defense.md).

Шаг 3 — это backend на Express + MongoDB и замена фронтенд-мока на реальные HTTP-запросы с JWT. Все четыре решения сдающего учтены: MongoDB локально, JWT в `localStorage`, фото ссылками, кураторы в MongoDB.

## 1. Что показать

1. Запустить MongoDB, затем `server` (`npm run dev`) и `frontend` (`npm run dev`).
2. Открыть `http://localhost:4000/api/health` — API отвечает JSON.
3. Открыть `http://localhost:4000/api/curators` — три куратора из MongoDB.
4. Открыть `http://localhost:4000/api/animals` — 21 животное, у каждого `curatorId` и `ownerId`.
5. На фронтенде открыть главную: данные пришли с API, а не из `localStorage`.
6. DevTools → Network: показать `GET /api/animals`, `GET /api/curators`, `POST /api/auth/login`.
7. Application → Local Storage: после входа там только `lapadoma:token` (JWT). Старых ключей `lapadoma:animals:v1`, `lapadoma:users:v1` больше нет.
8. Без входа открыть `/account` → редирект на `/login`.
9. Войти демо-пользователем, создать/изменить/удалить объявление.
10. В Network показать `Authorization: Bearer ...` у приватных запросов и `403` при попытке изменить чужое объявление через API.

## 2. Архитектура

```text
React → хук → Redux Toolkit → shelterApi.js → client.js (fetch + JWT)
                                          │
                                   HTTP + CORS
                                          ▼
                              Express (app.js, routes)
                                          │
                        requireAuth (JWT) ─┤
                                          ▼
                             controllers → Mongoose-модели
                                          │
                                          ▼
                                      MongoDB
```

- **`client.js`** — один `fetch`-клиент: подставляет `Authorization`, парсит JSON, превращает ошибки сервера в `ApiError` с `message`, `field`, `status`.
- **`shelterApi.js`** — функции предметной области: `fetchAnimals`, `fetchCurators`, `loginUser`, `registerUser`, `createAnimal` и т. д.
- **Redux-слайсы** не знают о Mongo и Express; их `createAsyncThunk`-действия вызывают `shelterApi` и обновляют состояние через `extraReducers`.
- **`AppBootstrap`** параллельно загружает сессию (`/api/auth/me`), животных и кураторов, показывает `Loader` и экран ошибки с повтором.

## 3. Где что лежит

| Файл | Что там |
| --- | --- |
| [server/src/server.js](../server/src/server.js) | Подключение к MongoDB, автосидирование, запуск и graceful shutdown |
| [server/src/app.js](../server/src/app.js) | Express-приложение, CORS, JSON, маршруты, 404 и error-middleware |
| [server/src/config/env.js](../server/src/config/env.js) | Переменные окружения и значения по умолчанию |
| [server/src/config/db.js](../server/src/config/db.js) | Подключение Mongoose с понятной ошибкой, если mongod не запущен |
| [server/src/models/User.js](../server/src/models/User.js) | Схема пользователя, `passwordHash: select:false`, `comparePassword` |
| [server/src/models/Curator.js](../server/src/models/Curator.js) | Схема куратора, `slug`, цвета, контакты, порядок |
| [server/src/models/Animal.js](../server/src/models/Animal.js) | Схема животного, валидаторы, ссылки на `User` и `Curator` |
| [server/src/middleware/authMiddleware.js](../server/src/middleware/authMiddleware.js) | Проверка `Bearer`-токена и загрузка `req.user` |
| [server/src/middleware/errorHandler.js](../server/src/middleware/errorHandler.js) | Единый формат ошибок и обработка ошибок Mongoose |
| [server/src/controllers/authController.js](../server/src/controllers/authController.js) | Регистрация, вход, `/me`, bcrypt, подпись JWT |
| [server/src/controllers/animalsController.js](../server/src/controllers/animalsController.js) | CRUD, проверка владельца, нормализация полей |
| [server/src/controllers/curatorsController.js](../server/src/controllers/curatorsController.js) | Список кураторов и один куратор по slug |
| [server/src/seed/seed.js](../server/src/seed/seed.js) | Идемпотентное создание кураторов, демо-пользователя и животных |
| [server/src/seed/data/](../server/src/seed/data) | JSON стартовых 21 животных и 3 кураторов |
| [frontend/src/api/client.js](../frontend/src/api/client.js) | Fetch-обёртка, JWT в localStorage, `ApiError` |
| [frontend/src/api/shelterApi.js](../frontend/src/api/shelterApi.js) | Запросы к `/api/...` |
| [frontend/src/store/slices/authSlice.js](../frontend/src/store/slices/authSlice.js) | `initializeAuth`, `login`, `register`, `logout` |
| [frontend/src/store/slices/animalsSlice.js](../frontend/src/store/slices/animalsSlice.js) | Загрузка и CRUD животных через API |
| [frontend/src/store/slices/curatorsSlice.js](../frontend/src/store/slices/curatorsSlice.js) | Кураторы из API |
| [frontend/src/app/AppBootstrap.jsx](../frontend/src/app/AppBootstrap.jsx) | Стартовая загрузка трёх источников данных |

## 4. API

Базовый адрес: `http://localhost:4000/api`.

### Публичные

| Метод | Путь | Что делает |
| --- | --- | --- |
| `GET` | `/health` | проверка, что API жив |
| `GET` | `/curators` | `{ curators }` |
| `GET` | `/curators/:slug` | `{ curator }` |
| `GET` | `/animals` | `{ animals }`, сортировка по `sortOrder` |
| `GET` | `/animals/:id` | `{ animal }` |
| `POST` | `/auth/register` | создать пользователя, вернуть `{ user, token }` |
| `POST` | `/auth/login` | проверить пароль, вернуть `{ user, token }` |

### Приватные

Заголовок: `Authorization: Bearer <JWT>`.

| Метод | Путь | Что делает |
| --- | --- | --- |
| `GET` | `/auth/me` | вернуть пользователя из токена |
| `POST` | `/animals` | создать объявление; `owner` берётся из `req.user._id` |
| `PUT` / `PATCH` | `/animals/:id` | изменить своё объявление |
| `DELETE` | `/animals/:id` | удалить своё объявление |

### Примеры

```bash
curl http://localhost:4000/api/animals

curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@lapadoma.ru","password":"demo123"}'

curl -X POST http://localhost:4000/api/animals \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"name":"Барсик","species":"cat","breed":"Метис","sex":"male","ageMonths":18,"city":"Симферополь","description":"Ласковый кот, который ищет дом.","curatorId":"marina","traits":["Ласковый"],"vaccinated":true,"sterilized":false}'
```

## 5. Вопросы и ответы

### Почему Express 5 и Mongoose 9?

Это актуальные версии на момент разработки. Express 5 сам передаёт ошибки из async-контроллеров в error-middleware, а Mongoose даёт схемы, валидацию, `populate` и приведение типов. Дополнительно мы всё равно оборачиваем контроллеры в `asyncHandler` — код остаётся понятным и переносимым.

### Где хранятся данные?

- Животные — коллекция `animals`.
- Кураторы — коллекция `curators`.
- Пользователи — коллекция `users`; пароль хранится только как bcrypt-хеш в `passwordHash`.
- В браузере остаётся только JWT в `localStorage` под ключом `lapadoma:token`.
- База по умолчанию: `mongodb://127.0.0.1:27017/lapadoma`.

### Как проходит регистрация?

1. Frontend валидирует форму.
2. `POST /api/auth/register` с `{ name, email, password }`.
3. Контроллер проверяет поля, ищет пользователя с таким email, при повторе возвращает `409` и `field: 'email'`.
4. `bcrypt.hash(password, 10)` создаёт хеш; в базу уходит `passwordHash`, а не пароль.
5. Сервер подписывает JWT: `jwt.sign({ sub: user._id }, JWT_SECRET, { expiresIn: '7d' })`.
6. Frontend сохраняет токен в `localStorage`, пользователь попадает в личный кабинет.

### Как проходит вход?

`POST /api/auth/login` → ищем пользователя по email с `select('+passwordHash')` → `bcrypt.compare` → при ошибке `401` и `field: 'password'` с общим текстом «Неверный email или пароль» → при успехе новый JWT. Одинаковый текст для неверного email и пароля не даёт понять, существует ли аккаунт.

### Что внутри JWT?

Три части: header, payload, signature. В payload только `sub` (id пользователя), `iat`, `exp`. Пароль и другие секреты в токен не кладём. Подпись проверяется на каждом приватном запросе.

### Почему `passwordHash` не попадает в ответы?

В схеме `User` поле `passwordHash` имеет `select: false`. Обычные запросы его не вернут, а сериализатор `serializeUser` явно перечисляет только `id`, `name`, `email`, `createdAt`.

### Как защищены приватные маршруты на сервере?

Middleware `requireAuth`:
1. берёт `Authorization: Bearer ...`;
2. проверяет подпись и срок JWT;
3. находит пользователя по `sub`;
4. кладёт документ в `req.user`;
5. только после этого вызывается контроллер.

Без токена или с истёкшим токеном будет `401`.

### Зачем на фронтенде остался `PrivateRoute`, если сервер всё проверяет?

`PrivateRoute` — UX-защита: не показывать приватную страницу гостю и перенаправить его на вход с запоминанием адреса. Настоящая защита данных — на сервере: без валидного JWT приватные эндпоинты не выполнятся, даже если обойти интерфейс через DevTools.

### Как проверяется владелец объявления?

В `createAnimal` владелец всегда `req.user._id`; поле `ownerId` из тела запроса игнорируется. В `updateAnimal` и `deleteAnimal` вызывается `ensureOwner`: если `animal.owner` не совпадает с `req.user._id`, возвращается `403`. Животные приюта имеют `owner: null` и через API не редактируются.

### Почему у куратора `slug`, а у животного ObjectId?

Куратор — справочная сущность с тремя фиксированными людьми. `slug` (`marina`, `nadezhda`, `sergey`) удобно использовать в URL, фильтрах и цветовых темах. Животные создаются пользователями динамически, поэтому у них стандартный MongoDB `_id` (ObjectId). В API куратор отдаётся как `{ id: slug, ... }`, а у животного есть `curatorId: slug`. В схеме Animal ссылка на куратора — ObjectId с `ref: 'Curator'`, при выдаче используется `populate('curator', 'slug')`.

### Что такое `populate` и зачем он нужен?

Animal хранит ссылку на Curator (ObjectId). `populate` подставляет документ куратора (или только поле `slug`) в результат запроса. Это аналог JOIN; мы не дублируем имя и цвет куратора в каждом животном.

### Почему id животных в адресах изменились?

Раньше фронтенд использовал моковые id вроде `marfa`. Теперь животные лежат в MongoDB и получают ObjectId. Ссылки на карточки и редактирование строятся из `animal.id`, поэтому работают автоматически. Старый адрес `/animals/marfa` — уже недействительный id и даёт 404; для перехода используйте ссылку с главной.

### Почему сортировка не по дате, а по `sortOrder`?

Так сохраняется задуманный порядок стартовых 21 животных (Марфа первая, Умка последняя), и новые объявления гарантированно встают в начало: при создании `sortOrder = -Date.now()`. При необходимости можно перейти на сортировку по `createdAt`.

### Как работает error-middleware?

Все ошибки приводятся к JSON:
- `ApiError` — сообщение и статус из контроллера;
- `ValidationError` Mongoose — первая ошибка с `field` и понятным текстом;
- `CastError` — 404 для некорректного id;
- дубликат ключа `11000` — 409, для email с `field: 'email'`;
- битый JSON — 400;
- неизвестная ошибка — 500 без утечки стека.

Фронтенд в `useForm` кладёт ошибку с `field` под нужный input, иначе показывает общий баннер.

### Как работает CORS?

Браузер с `http://localhost:5173` обращается к `http://localhost:4000`, то есть к другому Origin. В `app.js` подключён `cors` с белым списком адресов из `CLIENT_ORIGIN`. Запросы без Origin (curl, Postman) тоже разрешены.

### Как токен восстанавливается после перезагрузки?

`AppBootstrap` отправляет `initializeAuth()`. Если в `localStorage` есть `lapadoma:token`, отправляется `GET /api/auth/me` с этим токеном. При успехе пользователь снова авторизован; при `401` токен удаляется, интерфейс становится гостевым. Если сервер недоступен, показывается экран ошибки с повтором, а не ложный «выход».

### Что с «Запомнить меня»?

По условию JWT хранится в `localStorage`, поэтому сессия всегда переживает перезагрузку и закрытие браузера. Чекбокс, который бы ничего не менял, убран; на его месте подпись «Сессия сохранится в этом браузере».

### Как сидируются данные?

`ensureSeed()` вызывается при старте сервера:
- upsert-ит трёх кураторов, не перезаписывая существующих;
- создаёт демо-пользователя, если его нет;
- если животных нет — вставляет 21 запись, привязывая кураторов по slug и владельца Луны/Арчи к демо-пользователю.

`npm run seed:reset` удаляет коллекции `animals`, `curators`, `users` и запускает сид заново. Это удобно для чистой демонстрации.

### Почему фильтры и пагинация всё ещё на клиенте?

Данных мало (21 животное), а мгновенная фильтрация и ссылки с query-параметрами уже отлично работают. Сервер отдаёт весь список. При росте базы фильтры переносятся в `GET /api/animals?species=cat&page=2`; это не потребует менять компоненты, только `shelterApi` и стор.

### Почему кураторы только для чтения?

В ТЗ Шага 3 CRUD относится к объявлениям животных; кураторы — справочник, который мы храним в MongoDB и отдаём через API. Их можно менять через seed или расширить API/UI при необходимости.

### Что изменилось в тестах?

- Backend API: 42 проверки — 2–3 ошибки валидации, JWT, роли/владение, CRUD, коды 400/401/403/404/409.
- Full-stack E2E в headless Chrome: реальные данные из MongoDB, пагинация, фильтры, вход/возврат, JWT в `localStorage`, CRUD, регистрация, неверный пароль, повторный email, недоступный API и повторная загрузка.
- Негативные тесты ожидаемо дают в консоли сети `401`, `409` и `net::ERR_FAILED` при имитации падения API — это не ошибки React.

### Что важно сказать про ограничения?

- JWT в `localStorage` уязвим при XSS; более безопасный вариант — `httpOnly` cookie + CSRF-защита.
- Нет refresh-токенов, rate limiting, восстановления пароля и ролей.
- Демо-пароль показан на форме входа — только для учебного проекта.
- В production обязателен свой `JWT_SECRET`; значение по умолчанию годится лишь для локального запуска.
- Фото задаются ссылками; загрузки файлов нет.
- Авито — следующий шаг, Шаг 4.
