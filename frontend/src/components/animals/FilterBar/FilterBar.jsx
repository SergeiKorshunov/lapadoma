import { Search } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import {
  AGE_OPTIONS,
  SEX_OPTIONS,
  SOURCE_OPTIONS,
  SPECIES_OPTIONS,
} from '@/data/reference';
import styles from './FilterBar.module.css';

function SelectOptions({ options }) {
  return options.map((option) => (
    <option key={option.value} value={option.value}>
      {option.label}
    </option>
  ));
}

/**
 * Форма подбора питомца.
 *
 * Здесь используется «неуправляемая» форма: значения читаются из FormData
 * только в момент отправки. Родитель (HomePage) передаёт key={filterKey}:
 * когда фильтры в URL меняются (сабмит, сброс, кнопка «назад» браузера),
 * форма перемонтируется и defaultValue снова совпадают с URL.
 */
export function FilterBar({
  filters,
  curators = [],
  cities = [],
  onApply,
  onReset,
}) {
  const curatorOptions = [
    { value: 'all', label: 'Любой' },
    ...curators.map((curator) => ({ value: curator.id, label: curator.name })),
  ];

  const cityOptions = [
    { value: 'all', label: 'Любой' },
    ...cities.map((city) => ({ value: city, label: city })),
  ];

  const handleSubmit = (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    onApply({
      q: String(formData.get('q') ?? '').trim(),
      species: String(formData.get('species') ?? 'all'),
      sex: String(formData.get('sex') ?? 'all'),
      age: String(formData.get('age') ?? 'all'),
      city: String(formData.get('city') ?? 'all'),
      curator: String(formData.get('curator') ?? 'all'),
      source: String(formData.get('source') ?? 'all'),
    });
  };

  const handleReset = (event) => {
    // Сначала очищаем то, что пользователь мог успеть ввести,
    // затем родитель убирает фильтры из URL.
    event.currentTarget.form?.reset();
    onReset();
  };

  return (
    <form
      className={styles.panel}
      onSubmit={handleSubmit}
      aria-label="Подбор питомца по параметрам"
    >
      <div className={styles.header}>
        <div>
          <p className={styles.kicker}>Подбор питомца</p>
          <h2 className={styles.title}>Кто ждёт встречи?</h2>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
          Сбросить
        </Button>
      </div>

      <div className={styles.fields}>
        <Input
          icon={Search}
          label="Кличка, порода или текст"
          name="q"
          type="search"
          placeholder="Например, Марфа"
          defaultValue={filters.q}
          autoComplete="off"
          fieldClassName={styles.search}
        />

        <Input
          as="select"
          label="Вид"
          name="species"
          defaultValue={filters.species}
          fieldClassName={styles.field}
        >
          <SelectOptions options={SPECIES_OPTIONS} />
        </Input>

        <Input
          as="select"
          label="Пол"
          name="sex"
          defaultValue={filters.sex}
          fieldClassName={styles.field}
        >
          <SelectOptions options={SEX_OPTIONS} />
        </Input>

        <Input
          as="select"
          label="Возраст"
          name="age"
          defaultValue={filters.age}
          fieldClassName={styles.field}
        >
          <SelectOptions options={AGE_OPTIONS} />
        </Input>

        <Input
          as="select"
          label="Город"
          name="city"
          defaultValue={filters.city}
          fieldClassName={styles.field}
        >
          <SelectOptions options={cityOptions} />
        </Input>

        <Input
          as="select"
          label="Куратор"
          name="curator"
          defaultValue={filters.curator}
          fieldClassName={styles.field}
        >
          <SelectOptions options={curatorOptions} />
        </Input>

        <Input
          as="select"
          label="Источник"
          name="source"
          defaultValue={filters.source}
          fieldClassName={styles.field}
        >
          <SelectOptions options={SOURCE_OPTIONS} />
        </Input>

        <Button type="submit" leftIcon={Search} className={styles.submit}>
          Подобрать
        </Button>
      </div>
    </form>
  );
}
