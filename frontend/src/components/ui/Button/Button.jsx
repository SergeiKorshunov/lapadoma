import { cn } from '@/utils/cn';
import styles from './Button.module.css';

/**
 * Базовая кнопка.
 *
 * <Button>Сохранить</Button>
 * <Button as="a" href="tel:+79991234567" variant="secondary">Позвонить</Button>
 * <Button as={Link} to="/account" size="sm">Кабинет</Button>
 * <Button type="submit" isLoading={isSubmitting}>Войти</Button>
 */
export function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  isLoading = false,
  loadingLabel,
  disabled,
  className,
  children,
  type,
  ...rest
}) {
  const isNativeButton = Component === 'button';
  const label = isLoading && loadingLabel ? loadingLabel : children;

  return (
    <Component
      className={cn(
        styles.button,
        styles[variant],
        styles[size],
        fullWidth && styles.fullWidth,
        isLoading && styles.loading,
        className,
      )}
      {...(isNativeButton
        ? { type: type ?? 'button', disabled: disabled || isLoading }
        : {})}
      aria-busy={isLoading || undefined}
      {...rest}
    >
      {isLoading ? (
        <span className={styles.spinner} aria-hidden="true" />
      ) : (
        LeftIcon && <LeftIcon className={styles.icon} aria-hidden="true" />
      )}
      <span className={styles.label}>{label}</span>
      {!isLoading && RightIcon && <RightIcon className={styles.icon} aria-hidden="true" />}
    </Component>
  );
}
