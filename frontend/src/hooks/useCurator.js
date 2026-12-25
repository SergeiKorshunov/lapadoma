import { useSelector } from 'react-redux';

/**
 * Возвращает куратора по строковому id (slug).
 * Если id не найден — первого куратора из списка.
 */
export function useCurator(curatorId) {
  return useSelector(
    (state) =>
      state.curators.curators.find((curator) => curator.id === curatorId) ??
      state.curators.curators[0],
  );
}
