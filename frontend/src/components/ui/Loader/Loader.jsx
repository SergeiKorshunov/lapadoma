import { PawPrint } from 'lucide-react';
import { cn } from '@/utils/cn';
import styles from './Loader.module.css';

/**
 * Индикатор загрузки: используется при стартовой загрузке приложения
 * и в разделах, которые ждут данные. В кнопках работает компактный спиннер.
 *
 * size: 'sm' | 'md' | 'lg'; fullPage растягивает блок по высоте.
 */
export function Loader({ label = 'Загружаем…', size = 'md', fullPage = false, className }) {
  return (
    <div
      className={cn(styles.loader, styles[size], fullPage && styles.fullPage, className)}
      role="status"
      aria-live="polite"
    >
      <span className={styles.spinner} aria-hidden="true">
        <PawPrint className={styles.paw} />
      </span>
      {label && <span className={styles.label}>{label}</span>}
    </div>
  );
}
