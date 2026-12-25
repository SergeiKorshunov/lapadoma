import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Image as ImageIcon } from 'lucide-react';
import { Button, Checkbox, Input } from '@/components/ui';
import { CITIES, SEX_LABELS, SPECIES_LABELS } from '@/data/reference';
import { useCurators } from '@/hooks/useCurators';
import { useForm } from '@/hooks/useForm';
import styles from './AnimalForm.module.css';

/**
 * Начальные значения формы нового объявления.
 * Для редактирования AnimalForm получает initialValues из данных питомца.
 */
export const EMPTY_ANIMAL_FORM = {
  name: '',
  species: 'cat',
  breed: '',
  sex: 'female',
  ageMonths: '',
  city: CITIES[0],
  curatorId: 'marina',
  image: '',
  description: '',
  traits: '',
  vaccinated: false,
  sterilized: false,
};

const SPECIES_VALUES = ['cat', 'dog'];
const SEX_VALUES = ['male', 'female'];

/** Проверяем ссылку на фото: допустимы http(s)-URL или локальная иллюстрация /images/... */
function isValidImageSource(value) {
  const source = value.trim();
  if (!source) return true;
  if (source.startsWith('/images/')) return !/\s/.test(source);
  return /^https?:\/\/[^\s]+$/i.test(source);
}

/**
 * Валидация анкеты питомца.
 * Возвращает объект только с ошибочными полями — его удобно передать в useForm.
 */
export function validateAnimal(values, curatorIds = []) {
  const errors = {};
  const name = String(values.name ?? '').trim();
  const breed = String(values.breed ?? '').trim();
  const description = String(values.description ?? '').trim();
  const age = Number(values.ageMonths);

  if (!name) errors.name = 'Введите кличку';
  else if (name.length < 2) errors.name = 'Кличка должна содержать минимум 2 символа';
  else if (name.length > 40) errors.name = 'Слишком длинная кличка — максимум 40 символов';

  if (!SPECIES_VALUES.includes(values.species)) errors.species = 'Выберите вид питомца';

  if (!breed) errors.breed = 'Укажите породу или «Метис»';
  else if (breed.length > 60) errors.breed = 'Слишком длинное название породы';

  if (!SEX_VALUES.includes(values.sex)) errors.sex = 'Выберите пол питомца';

  if (String(values.ageMonths).trim() === '') {
    errors.ageMonths = 'Укажите возраст';
  } else if (!Number.isInteger(age) || age < 1 || age > 360) {
    errors.ageMonths = 'Возраст — целое число месяцев от 1 до 360';
  }

  if (!CITIES.includes(values.city)) errors.city = 'Выберите город';

  if (!curatorIds.length || !curatorIds.includes(values.curatorId)) {
    errors.curatorId = 'Выберите куратора питомца';
  }

  if (!isValidImageSource(String(values.image ?? ''))) {
    errors.image = 'Укажите ссылку вида https://... или оставьте поле пустым';
  }

  if (!description) errors.description = 'Расскажите о питомце';
  else if (description.length < 20) {
    errors.description = 'Слишком коротко — расскажите хотя бы о характере (от 20 символов)';
  } else if (description.length > 2000) {
    errors.description = 'Описание слишком длинное — до 2000 символов';
  }

  const traits = String(values.traits ?? '').trim();
  if (traits.length > 160) errors.traits = 'Слишком длинный список — до 160 символов';

  return errors;
}

/**
 * Приводим значения формы к типам, которые ждёт API:
 * число месяцев, массив характера, обрезанные пробелы.
 */
function normalizeAnimalValues(values) {
  return {
    name: String(values.name).trim(),
    species: values.species,
    breed: String(values.breed).trim(),
    sex: values.sex,
    ageMonths: Number(values.ageMonths),
    city: values.city,
    curatorId: values.curatorId,
    image: String(values.image ?? '').trim(),
    description: String(values.description).trim(),
    traits: String(values.traits ?? '')
      .split(',')
      .map((trait) => trait.trim())
      .filter(Boolean)
      .slice(0, 8),
    vaccinated: Boolean(values.vaccinated),
    sterilized: Boolean(values.sterilized),
  };
}

/**
 * Форма анкеты питомца.
 *
 * props:
 *  - initialValues — значения для режима редактирования;
 *  - submitLabel / loadingLabel — тексты кнопки;
 *  - cancelTo — куда вернуться по «Отмене»;
 *  - onSubmit — async-функция, которая получает уже нормализованные данные.
 *
 * Вся логика значений, ошибок и загрузки — в хуке useForm.
 */
export function AnimalForm({
  initialValues = EMPTY_ANIMAL_FORM,
  submitLabel = 'Опубликовать объявление',
  loadingLabel = 'Сохраняем…',
  cancelTo = '/account',
  onSubmit,
}) {
  const navigate = useNavigate();
  const { curators } = useCurators();
  const curatorIds = curators.map((curator) => curator.id);

  const {
    values,
    handleChange,
    handleBlur,
    handleSubmit,
    getError,
    isSubmitting,
    submitError,
  } = useForm({
    initialValues,
    validate: (formValues) => validateAnimal(formValues, curatorIds),
    onSubmit: async (formValues) => {
      await onSubmit(normalizeAnimalValues(formValues));
    },
  });

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <fieldset className={styles.group}>
        <legend className={styles.legend}>Знакомство</legend>
        <p className={styles.groupHint}>Коротко о том, кто ищет дом.</p>

        <div className={styles.grid}>
          <Input
            label="Кличка"
            name="name"
            type="text"
            placeholder="Например, Марфа"
            autoComplete="off"
            value={values.name}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('name')}
            required
          />

          <Input
            as="select"
            label="Вид"
            name="species"
            value={values.species}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('species')}
            required
          >
            {Object.entries(SPECIES_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Input>

          <Input
            label="Порода"
            name="breed"
            type="text"
            placeholder="Метис или порода"
            autoComplete="off"
            value={values.breed}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('breed')}
            required
          />

          <Input
            as="select"
            label="Пол"
            name="sex"
            value={values.sex}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('sex')}
            required
          >
            {Object.entries(SEX_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Input>

          <Input
            label="Возраст, месяцев"
            name="ageMonths"
            type="number"
            inputMode="numeric"
            min="1"
            max="360"
            placeholder="Например, 18"
            hint="Укажите полных месяцев: 18 — это 1 год и 6 месяцев."
            value={values.ageMonths}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('ageMonths')}
            required
          />

          <Input
            as="select"
            label="Город"
            name="city"
            value={values.city}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('city')}
            required
          >
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </Input>

          <Input
            as="select"
            label="Куратор"
            name="curatorId"
            hint="Куратор — человек, который отвечает за питомца и общается с будущими хозяевами."
            value={values.curatorId}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('curatorId')}
            fieldClassName={styles.full}
            required
          >
            {curators.map((curator) => (
              <option key={curator.id} value={curator.id}>
                {curator.name}
              </option>
            ))}
          </Input>
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>Фото и история</legend>
        <p className={styles.groupHint}>
          Чем теплее и подробнее рассказ, тем скорее откликнется будущий хозяин.
        </p>

        <div className={styles.grid}>
          <Input
            label="Ссылка на фото"
            name="image"
            type="text"
            inputMode="url"
            icon={ImageIcon}
            placeholder="https://example.com/photo.jpg"
            hint="Можно вставить ссылку или оставить поле пустым — покажем иллюстрацию."
            value={values.image}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('image')}
            fieldClassName={styles.full}
          />

          <Input
            as="textarea"
            label="Описание"
            name="description"
            rows="5"
            placeholder="Расскажите о характере, привычках и о том, как питомец оказался в приюте."
            hint="Несколько тёплых и честных предложений лучше длинного текста."
            value={values.description}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('description')}
            fieldClassName={styles.full}
            required
          />

          <Input
            label="Характер"
            name="traits"
            type="text"
            placeholder="Ласковый, игривый, любит детей"
            hint="Перечислите через запятую — покажем на странице питомца."
            value={values.traits}
            onChange={handleChange}
            onBlur={handleBlur}
            error={getError('traits')}
            fieldClassName={styles.full}
          />
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>Здоровье</legend>
        <p className={styles.groupHint}>
          Отметьте, что уже сделано. Эти сведения увидят посетители анкеты.
        </p>

        <div className={styles.checks}>
          <Checkbox
            label="Вакцинация сделана"
            name="vaccinated"
            checked={values.vaccinated}
            onChange={handleChange}
          />
          <Checkbox
            label="Стерилизация сделана"
            name="sterilized"
            checked={values.sterilized}
            onChange={handleChange}
          />
        </div>
      </fieldset>

      {submitError && (
        <p className={styles.formError} role="alert">
          {submitError}
        </p>
      )}

      <div className={styles.actions}>
        <Button
          type="submit"
          size="lg"
          rightIcon={ArrowUpRight}
          isLoading={isSubmitting}
          loadingLabel={loadingLabel}
        >
          {submitLabel}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="lg"
          onClick={() => navigate(cancelTo)}
          disabled={isSubmitting}
        >
          Отмена
        </Button>
      </div>
    </form>
  );
}
