/**
 * Чистые функции фильтрации — без React и без библиотеки состояния.
 * Их легко тестировать и объяснять: на вход массив и объект фильтров,
 * на выход новый массив подходящих животных.
 */

/**
 * Возрастная группа по возрасту в месяцах.
 * Границы не пересекаются, поэтому каждый питомец попадает ровно в одну группу.
 */
export function getAgeGroup(ageMonths) {
  if (ageMonths < 12) return 'baby';
  if (ageMonths < 36) return 'young';
  if (ageMonths < 84) return 'adult';
  return 'senior';
}

/**
 * Фильтрует единый каталог: животных приюта (source='shelter') и
 * внешние объявления Авито (source='avito'). У внешних объявлений
 * часть полей может быть неизвестна (sex=null, ageMonths=null):
 * при выборе соответствующего фильтра такие карточки не показываются.
 *
 * @param {Array} animals — животные приюта и внешние объявления
 * @param {{ q: string, species: string, sex: string, age: string, city: string, curator: string, source?: string }} filters
 * @returns {Array} отфильтрованный массив в исходном порядке
 */
export function filterAnimals(animals, filters) {
  const query = filters.q.trim().toLowerCase();

  return animals.filter((animal) => {
    if (query) {
      const haystack =
        `${animal.name ?? ''} ${animal.title ?? ''} ${animal.breed ?? ''} ${animal.description ?? ''}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    if (filters.species !== 'all' && animal.species !== filters.species) return false;
    if (filters.sex !== 'all' && animal.sex !== filters.sex) return false;
    if (
      filters.age !== 'all' &&
      (animal.ageMonths == null || getAgeGroup(animal.ageMonths) !== filters.age)
    ) {
      return false;
    }
    if (filters.city !== 'all' && animal.city !== filters.city) return false;
    if (filters.curator !== 'all' && animal.curatorId !== filters.curator) return false;
    if (filters.source && filters.source !== 'all' && animal.source !== filters.source) {
      return false;
    }

    return true;
  });
}
