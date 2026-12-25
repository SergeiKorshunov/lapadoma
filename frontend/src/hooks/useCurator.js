import { useCuratorsStore } from '@/store/useCuratorsStore';

/**
 * Возвращает куратора по его строковому id (slug).
 * Если id не найден — первого куратора из списка.
 *
 * Кураторы загружаются в AppBootstrap до рендера маршрутов,
 * поэтому в карточках и анкетах список уже готов.
 */
export function useCurator(curatorId) {
  return useCuratorsStore(
    (state) =>
      state.curators.find((curator) => curator.id === curatorId) ??
      state.curators[0],
  );
}
