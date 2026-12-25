import { useId } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';
import styles from './Checkbox.module.css';

/**
 * Кастомный чекбокс с сохранением нативного input внутри.
 * Такой элемент остаётся доступным с клавиатуры и работает с label.
 *
 * error — сообщение валидации; выводится под чекбоксом.
 */
export function Checkbox({ label, description, error, id, className, ...rest }) {
  const generatedId = useId().replace(/:/g, '');
  const checkboxId = id || generatedId;

  return (
    <div className={cn(styles.field, className)}>
      <label className={styles.wrapper} htmlFor={checkboxId}>
        <input
          id={checkboxId}
          type="checkbox"
          className={styles.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${checkboxId}-error` : undefined}
          {...rest}
        />
        <span className={styles.box} aria-hidden="true">
          <Check className={styles.icon} />
        </span>
        <span className={styles.text}>
          <span className={styles.label}>{label}</span>
          {description && <span className={styles.description}>{description}</span>}
        </span>
      </label>
      {error && (
        <p id={`${checkboxId}-error`} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
