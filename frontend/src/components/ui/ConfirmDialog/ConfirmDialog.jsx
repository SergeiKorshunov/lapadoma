import { useEffect, useId, useRef } from 'react';
import { TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button/Button';
import styles from './ConfirmDialog.module.css';

/**
 * Модальное окно подтверждения на нативном <dialog>.
 *
 * showModal() даёт браузеру самому позаботиться о фокусе, фоне и клавише Esc.
 * isBusy блокирует повторное нажатие и показывает спиннер на кнопке.
 * error позволяет показать ошибку удаления прямо в окне.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Удалить',
  cancelLabel = 'Отмена',
  loadingLabel = 'Удаляем…',
  onConfirm,
  onCancel,
  isBusy = false,
  error,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  // Синхронизируем React-состояние open с нативным модальным окном.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        // Не даём Esc закрыть окно, пока идёт удаление.
        event.preventDefault();
        if (!isBusy) onCancel();
      }}
      onClick={(event) => {
        // Клик по затемнённому фону (вне содержимого) закрывает окно.
        if (event.target === event.currentTarget && !isBusy) onCancel();
      }}
    >
      <div className={styles.inner}>
        <span className={styles.icon} aria-hidden="true">
          <TriangleAlert />
        </span>

        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <p id={descriptionId} className={styles.text}>
          {description}
        </p>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <div className={styles.actions}>
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isBusy}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={onConfirm}
            isLoading={isBusy}
            loadingLabel={loadingLabel}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
