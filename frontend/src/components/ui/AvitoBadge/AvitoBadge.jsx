import { cn } from '@/utils/cn';
import { withBasePath } from '@/utils/withBasePath';
import styles from './AvitoBadge.module.css';

/**
 * Бейдж источника для карточек из Авито.
 * Знак — четыре цветных круга из официального логотипа (Wikimedia Commons,
 * public domain / trademark Avito). Используем его только как указание
 * источника, не как обозначение партнёрства.
 */
export function AvitoBadge({ isDemo = false, className }) {
  return (
    <span className={cn(styles.badge, className)}>
      <img
        className={styles.icon}
        src={withBasePath('/images/avito-icon.svg')}
        alt=""
        width="18"
        height="17"
        aria-hidden="true"
      />
      <span className={styles.text}>Из Авито</span>
      {isDemo && <span className={styles.demo}>демо</span>}
    </span>
  );
}
