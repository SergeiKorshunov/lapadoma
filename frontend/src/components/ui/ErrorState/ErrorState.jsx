import { RefreshCw, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import { cn } from '@/utils/cn';
import styles from './ErrorState.module.css';

/**
 * Единый блок ошибки для загрузки данных и неудачных действий.
 */
export function ErrorState({
  title = 'Что-то пошло не так',
  message = 'Не удалось загрузить данные. Попробуйте ещё раз.',
  onRetry,
  retryLabel = 'Попробовать снова',
  className,
}) {
  return (
    <div className={cn(styles.wrap, className)} role="alert">
      <span className={styles.icon} aria-hidden="true">
        <TriangleAlert />
      </span>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.text}>{message}</p>
      {onRetry && (
        <Button
          type="button"
          variant="secondary"
          leftIcon={RefreshCw}
          onClick={onRetry}
        >
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
