import { useId } from 'react';
import { cn } from '@/utils/cn';
import styles from './Input.module.css';

/**
 * Универсальное поле формы: input, textarea или select.
 *
 * <Input label="Кличка" name="name" placeholder="Например, Марфа" />
 * <Input as="select" label="Вид" name="species">...</Input>
 * <Input as="textarea" label="Описание" rows={4} />
 *
 * Пропсы label, hint и error — часть дизайн-системы, а не атрибуты HTML.
 */
export function Input({
  as: Component = 'input',
  label,
  hint,
  error,
  icon: Icon,
  required = false,
  id,
  className,
  fieldClassName,
  children,
  ...rest
}) {
  const generatedId = useId().replace(/:/g, '');
  const inputId = id || generatedId;
  const isSelect = Component === 'select';
  const isTextarea = Component === 'textarea';
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className={cn(styles.field, fieldClassName)}>
      {label && (
        <label className={styles.label} htmlFor={inputId}>
          {label}
          {required && (
            <span className={styles.required} aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div className={styles.controlWrap}>
        {Icon && <Icon className={styles.icon} aria-hidden="true" />}
        <Component
          id={inputId}
          className={cn(
            styles.control,
            isTextarea && styles.textarea,
            isSelect && styles.select,
            Icon && styles.withIcon,
            error && styles.invalid,
            className,
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          aria-required={required || undefined}
          required={required || undefined}
          {...rest}
        >
          {isSelect ? children : null}
        </Component>
      </div>

      {error && (
        <p id={`${inputId}-error`} className={styles.error} role="alert">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={`${inputId}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
    </div>
  );
}
