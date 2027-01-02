import { createBrowserRouter } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout/Layout';
import { AdminRoute } from '@/components/routing/AdminRoute/AdminRoute';
import { PrivateRoute } from '@/components/routing/PrivateRoute/PrivateRoute';
import { HomePage } from '@/pages/HomePage/HomePage';
import { AnimalPage } from '@/pages/AnimalPage/AnimalPage';
import { CuratorsPage } from '@/pages/CuratorsPage/CuratorsPage';
import { MapPage } from '@/pages/MapPage/MapPage';
import { HelpPage } from '@/pages/HelpPage/HelpPage';
import { LoginPage } from '@/pages/LoginPage/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage/RegisterPage';
import { AccountPage } from '@/pages/AccountPage/AccountPage';
import { AddAnimalPage } from '@/pages/AddAnimalPage/AddAnimalPage';
import { EditAnimalPage } from '@/pages/EditAnimalPage/EditAnimalPage';
import { AdminOrdersPage } from '@/pages/AdminOrdersPage/AdminOrdersPage';
import { NotFoundPage } from '@/pages/NotFoundPage/NotFoundPage';

/**
 * Все маршруты собраны в одном месте (React Router v7, data router).
 *
 * Публичные:
 *   /                        — главная со списком, фильтрами и пагинацией
 *   /animals/:animalId        — страница одного питомца
 *   /curators                 — три куратора приюта
 *   /map                      — карта животных и объявлений по городам Крыма
 *   /help                     — мини-магазин помощи «Помогите нам»
 *   /login, /register         — вход и регистрация
 *   /admin                    — защищённая админ-страница со всеми заказами
 *
 * Приватные (обёрнуты PrivateRoute):
 *   /account                        — личный кабинет
 *   /account/animals/new            — добавление питомца
 *   /account/animals/:animalId/edit — редактирование своего объявления
 *
 * Приватный родительский маршрут без path нужен только для проверки доступа:
 * его дети рендерятся через <Outlet />, если пользователь авторизован.
 */
// На Render base = "/", на GitHub Pages base = "/lapadoma/".
// React Router должен знать этот префикс, иначе внутренние маршруты
// и ссылки будут строиться от корня github.io, а не от пути проекта.
const routerBasename =
  import.meta.env.BASE_URL === '/'
    ? '/'
    : import.meta.env.BASE_URL.replace(/\/$/, '');

export const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      children: [
        { index: true, element: <HomePage /> },
        { path: 'animals/:animalId', element: <AnimalPage /> },
        { path: 'curators', element: <CuratorsPage /> },
        { path: 'map', element: <MapPage /> },
        { path: 'help', element: <HelpPage /> },
        { path: 'login', element: <LoginPage /> },
        { path: 'register', element: <RegisterPage /> },

        {
          element: <PrivateRoute />,
          children: [
            { path: 'account', element: <AccountPage /> },
            { path: 'account/animals/new', element: <AddAnimalPage /> },
            {
              path: 'account/animals/:animalId/edit',
              element: <EditAnimalPage />,
            },
          ],
        },

        {
          element: <AdminRoute />,
          children: [{ path: 'admin', element: <AdminOrdersPage /> }],
        },

        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  { basename: routerBasename },
);
