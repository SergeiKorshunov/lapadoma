import { useCallback, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CITIES, PAGE_SIZE } from '@/data/reference';
import { filterAnimals } from '@/utils/animalFilters';

const FILTER_PARAMS = ['q', 'species', 'sex', 'age', 'city', 'curator', 'source'];
const SPECIES_VALUES = ['cat', 'dog'];
const SEX_VALUES = ['male', 'female'];
const AGE_VALUES = ['baby', 'young', 'adult', 'senior'];
const SOURCE_VALUES = ['shelter', 'avito'];

function normalizeValue(value, allowedValues) {
  return allowedValues.includes(value) ? value : 'all';
}

/**
 * Кастомный хук фильтров и пагинации.
 *
 * Фильтры и номер страницы хранятся в URL (query string):
 *   /?species=cat&curator=marina&source=avito&page=2
 *
 * В каталог объединяются:
 *  - животные приюта (source='shelter');
 *  - внешние объявления Авито (source='avito').
 *
 * Сначала идут животные приюта в своём порядке, затем объявления Авито
 * (API отдаёт их от свежих к старым). Фильтр «Источник» позволяет
 * показать только одну группу.
 */
export function useAnimalFilters(animals, curators = [], externalListings = []) {
  const [searchParams, setSearchParams] = useSearchParams();

  const curatorIds = useMemo(
    () => curators.map((curator) => curator.id),
    [curators],
  );

  const catalog = useMemo(
    () => [
      ...animals.map((animal) => ({ ...animal, source: 'shelter' })),
      ...externalListings.map((listing) => ({
        ...listing,
        source: 'avito',
        name: listing.title,
        breed: listing.breed || '',
        description: listing.description || '',
      })),
    ],
    [animals, externalListings],
  );

  // Города для фильтра: города приюта + все города, которые встретились
  // в карточках Авито (Крым и Севастополь приходят из данных, а не из константы).
  const cityValues = useMemo(() => {
    const fromCatalog = catalog.map((item) => item.city).filter(Boolean);
    const extraCities = [
      ...new Set(fromCatalog.filter((city) => !CITIES.includes(city))),
    ].sort((a, b) => a.localeCompare(b, 'ru'));

    return [...CITIES, ...extraCities];
  }, [catalog]);

  const filters = useMemo(
    () => ({
      q: searchParams.get('q') ?? '',
      species: normalizeValue(searchParams.get('species'), SPECIES_VALUES),
      sex: normalizeValue(searchParams.get('sex'), SEX_VALUES),
      age: normalizeValue(searchParams.get('age'), AGE_VALUES),
      city: normalizeValue(searchParams.get('city'), cityValues),
      curator: normalizeValue(searchParams.get('curator'), curatorIds),
      source: normalizeValue(searchParams.get('source'), SOURCE_VALUES),
    }),
    [cityValues, curatorIds, searchParams],
  );

  // Номер страницы из URL. Некорректные значения превращаем в 1.
  const requestedPage = Math.max(
    1,
    Number.parseInt(searchParams.get('page') ?? '1', 10) || 1,
  );

  // Пересчитываем список только тогда, когда изменились данные или фильтры.
  const filteredAnimals = useMemo(
    () => filterAnimals(catalog, filters),
    [catalog, filters],
  );

  const totalPages = Math.max(1, Math.ceil(filteredAnimals.length / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);

  const paginatedAnimals = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredAnimals.slice(start, start + PAGE_SIZE);
  }, [filteredAnimals, page]);

  const total = filteredAnimals.length;
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  const applyFilters = useCallback(
    (nextFilters) => {
      const params = new URLSearchParams(searchParams);

      FILTER_PARAMS.forEach((key) => {
        const value = String(nextFilters[key] ?? '').trim();
        if (!value || value === 'all') {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });

      params.delete('page');
      setSearchParams(params);
    },
    [searchParams, setSearchParams],
  );

  const resetFilters = useCallback(() => {
    const params = new URLSearchParams(searchParams);
    FILTER_PARAMS.forEach((key) => params.delete(key));
    params.delete('page');
    setSearchParams(params);
  }, [searchParams, setSearchParams]);

  const setPage = useCallback(
    (nextPage) => {
      const safePage = Math.min(Math.max(1, nextPage), totalPages);
      const params = new URLSearchParams(searchParams);

      if (safePage <= 1) {
        params.delete('page');
      } else {
        params.set('page', String(safePage));
      }

      setSearchParams(params);
    },
    [searchParams, setSearchParams, totalPages],
  );

  // Если после удаления или смены фильтра страница стала недоступной,
  // аккуратно исправляем URL (без новой записи в истории).
  useEffect(() => {
    if (requestedPage <= totalPages) return;

    const params = new URLSearchParams(searchParams);
    if (totalPages <= 1) {
      params.delete('page');
    } else {
      params.set('page', String(totalPages));
    }
    setSearchParams(params, { replace: true });
  }, [requestedPage, searchParams, setSearchParams, totalPages]);

  return {
    filters,
    page,
    totalPages,
    total,
    from,
    to,
    cities: cityValues,
    filteredAnimals,
    paginatedAnimals,
    /** Стабильный ключ, по которому FilterBar понимает, что URL изменился. */
    filterKey: JSON.stringify(filters),
    applyFilters,
    resetFilters,
    setPage,
  };
}
