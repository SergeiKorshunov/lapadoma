import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { ErrorState } from '@/components/ui/ErrorState/ErrorState';
import { Loader } from '@/components/ui/Loader/Loader';
import { useAnimalsStore } from '@/store/useAnimalsStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useCuratorsStore } from '@/store/useCuratorsStore';
import { useExternalListingsStore } from '@/store/useExternalListingsStore';
import { router } from '@/app/router';
import styles from './AppBootstrap.module.css';

/**
 * Стартовая загрузка приложения.
 *
 * Параллельно:
 *  - восстанавливаем сессию по JWT (GET /api/auth/me);
 *  - загружаем животных (GET /api/animals);
 *  - загружаем кураторов (GET /api/curators);
 *  - загружаем объявления Авито (GET /api/avito/listings).
 *
 * Пока всё не готово — Loader. При ошибке — экран с кнопкой повтора.
 * После загрузки маршруты рендерятся, и Header/PrivateRoute уже знают,
 * авторизован ли пользователь.
 */
export function AppBootstrap() {
  const authStatus = useAuthStore((state) => state.status);
  const authError = useAuthStore((state) => state.error);
  const initializeAuth = useAuthStore((state) => state.initialize);

  const animalsStatus = useAnimalsStore((state) => state.status);
  const animalsError = useAnimalsStore((state) => state.error);
  const loadAnimals = useAnimalsStore((state) => state.fetchAnimals);

  const curatorsStatus = useCuratorsStore((state) => state.status);
  const curatorsError = useCuratorsStore((state) => state.error);
  const loadCurators = useCuratorsStore((state) => state.fetchCurators);

  const externalStatus = useExternalListingsStore((state) => state.status);
  const externalError = useExternalListingsStore((state) => state.error);
  const loadExternalListings = useExternalListingsStore((state) => state.fetchListings);

  useEffect(() => {
    // getState() защищает от двойного запуска в StrictMode.
    if (useAuthStore.getState().status === 'idle') initializeAuth();
    if (useAnimalsStore.getState().status === 'idle') loadAnimals();
    if (useCuratorsStore.getState().status === 'idle') loadCurators();
    if (useExternalListingsStore.getState().status === 'idle') loadExternalListings();
  }, [initializeAuth, loadAnimals, loadCurators, loadExternalListings]);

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
      const authState = useAuthStore.getState();
      const animalsState = useAnimalsStore.getState();
      const curatorsState = useCuratorsStore.getState();
      const externalState = useExternalListingsStore.getState();

      if (authState.status === 'error') authState.initialize();
      if (animalsState.status === 'error') animalsState.fetchAnimals();
      if (curatorsState.status === 'error') curatorsState.fetchCurators();
      if (externalState.status === 'error') externalState.fetchListings();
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
