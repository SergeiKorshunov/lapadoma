import { useCallback, useState } from 'react';

/**
 * Кастомный хук для форм: хранит значения, ошибки, «трогали ли поле»
 * и состояние отправки. Один и тот же хук используется в формах входа,
 * регистрации и добавления/редактирования питомца.
 *
 * @param {object} options
 * @param {object} options.initialValues — начальные значения полей
 * @param {(values: object) => object} options.validate — функция валидации,
 *        возвращает объект { имяПоля: текстОшибки } только для ошибок
 * @param {(values: object) => Promise<void>} options.onSubmit — асинхронная отправка
 */
export function useForm({ initialValues, validate, onSubmit }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  /**
   * Ошибка показывается, если пользователь уже ушёл с поля
   * или попытался отправить форму. Так форма не «кричит» с первой секунды.
   */
  const getError = (name) =>
    touched[name] || submitAttempted ? errors[name] : undefined;

  const handleChange = useCallback(
    (event) => {
      const { name, type, value, checked } = event.target;
      const nextValue = type === 'checkbox' ? checked : value;
      const nextValues = { ...values, [name]: nextValue };

      setValues(nextValues);
      setSubmitError('');

      // Если форма уже отправлялась или поле трогали — пересчитываем ошибки.
      if (validate && (submitAttempted || touched[name] || errors[name])) {
        setErrors(validate(nextValues));
      }
    },
    [errors, submitAttempted, touched, validate, values],
  );

  const handleBlur = useCallback(
    (event) => {
      const { name } = event.target;
      setTouched((prev) => ({ ...prev, [name]: true }));
      if (validate) setErrors(validate(values));
    },
    [validate, values],
  );

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      if (isSubmitting) return;

      // Сохраняем ссылку на форму до await: после await event.currentTarget уже null.
      const form = event.currentTarget;
      const validationErrors = validate ? validate(values) : {};
      const firstInvalidField = Object.keys(validationErrors).find(
        (name) => validationErrors[name],
      );

      setSubmitAttempted(true);
      setTouched(
        Object.fromEntries(Object.keys(values).map((name) => [name, true])),
      );
      setErrors(validationErrors);
      setSubmitError('');

      if (firstInvalidField) {
        focusField(form, firstInvalidField);
        return;
      }

      setIsSubmitting(true);

      try {
        await onSubmit(values);
      } catch (error) {
        if (error?.field) {
          setErrors((prev) => ({ ...prev, [error.field]: error.message }));
          focusField(form, error.field);
        } else {
          setSubmitError(
            error?.message || 'Не удалось выполнить действие. Попробуйте ещё раз.',
          );
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [isSubmitting, onSubmit, validate, values],
  );

  /** Очистить ошибки, например после подстановки демо-данных. */
  const clearErrors = useCallback(() => {
    setErrors({});
    setSubmitError('');
  }, []);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    submitError,
    getError,
    handleChange,
    handleBlur,
    handleSubmit,
    setValues,
    setSubmitError,
    clearErrors,
  };
}

/** Переводит фокус на первое поле с ошибкой (удобно для клавиатуры и скринридеров). */
function focusField(form, name) {
  const field = form?.elements?.namedItem(name);
  if (field && typeof field.focus === 'function') field.focus();
}

/**
 * Хелперы для форм: проверка e-mail и обязательного текста.
 * Используются в validate-функциях конкретных страниц.
 */
export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function requiredText(value, message) {
  return String(value ?? '').trim() ? '' : message;
}
