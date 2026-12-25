import { useEffect } from 'react';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { ErrorState } from '@/components/ui/ErrorState/ErrorState';
import { Loader } from '@/components/ui/Loader/Loader';
import { fetchAnimals } from '@/store/slices/animalsSlice';
import { initializeAuth } from '@/store/slices/authSlice';
import { fetchCurators } from '@/store/slices/curatorsSlice';
import { fetchExternalListings } from '@/store/slices/externalListingsSlice';
import { router } from '@/app/router';
import styles from './AppBootstrap.module.css';

/**
 * Стартовая загрузка приложения через Redux Toolkit.
 *
 * Параллельно:
 *  - восстанавливаем сессию по JWT (GET /api/auth/me);
 *  - загружаем животных (GET /api/animals);
 *  - загружаем кураторов (GET /api/curators);
 *  - загружаем объявления Авито (GET /api/avito/listings).
 *
 * Пока всё не готово — Loader. При ошибке — экран с кнопкой повтора.
 */
export function AppBootstrap() {
  const dispatch = useDispatch();
  const store = useStore();

  const authStatus = useSelector((state) => state.auth.status);
  const authError = useSelector((state) => state.auth.error);

  const animalsStatus = useSelector((state) => state.animals.status);
  const animalsError = useSelector((state) => state.animals.error);

  const curatorsStatus = useSelector((state) => state.curators.status);
  const curatorsError = useSelector((state) => state.curators.error);

  const externalStatus = useSelector((state) => state.externalListings.status);
  const externalError = useSelector((state) => state.externalListings.error);

  useEffect(() => {
    // getState() защищает от двойного запуска в StrictMode: после первого
    // dispatch статус уже не idle, поэтому повторный запрос не уходит.
    const state = store.getState();
    if (state.auth.status === 'idle') dispatch(initializeAuth());
    if (state.animals.status === 'idle') dispatch(fetchAnimals());
    if (state.curators.status === 'idle') dispatch(fetchCurators());
    if (state.externalListings.status === 'idle') dispatch(fetchExternalListings());
  }, [dispatch, store]);

  const isLoading =
    authStatus === 'idle' ||
    authStatus === 'loading' ||
    animalsStatus === 'idle' ||
    animalsStatus === 'loading' ||
    curatorsStatus === 'idle' ||
    curatorsStatus === 'loading' ||
    externalStatus === 'idle' ||
    externalStatus === 'loading';

  const error = authError || animalsError || curatorsError || externalError;

  if (isLoading) {
    return (
      <div className={styles.screen}>
        <Loader size="lg" fullPage label="Открываем двери приюта…" />
      </div>
    );
  }

  if (error) {
    const retry = () => {
      const state = store.getState();

      if (state.auth.status === 'error') dispatch(initializeAuth());
      if (state.animals.status === 'error') dispatch(fetchAnimals());
      if (state.curators.status === 'error') dispatch(fetchCurators());
      if (state.externalListings.status === 'error') {
        dispatch(fetchExternalListings());
      }
    };

    return (
      <div className={styles.screen}>
        <ErrorState
          title="Не получилось открыть приют"
          message={error}
          onRetry={retry}
        />
      </div>
    );
  }

  return <RouterProvider router={router} />;
}
