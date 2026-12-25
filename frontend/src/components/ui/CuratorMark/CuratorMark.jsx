import { Hand } from 'lucide-react';
import { curatorThemeStyle } from '@/utils/curatorTheme';
import { cn } from '@/utils/cn';
import styles from './CuratorMark.module.css';

/**
 * Отметка куратора: человеческая ладонь + имя.
 * Цвет ладони и плашки берётся из данных куратора через CSS-переменные.
 *
 * variant="full" — ладонь + подпись «Куратор Марина» (карточки, анкеты);
 * variant="icon" — только ладонь в цветной плашке (поверх портрета).
 */
export function CuratorMark({ curator, variant = 'full', className }) {
  const isIcon = variant === 'icon';

  return (
    <span
      className={cn(styles.mark, isIcon && styles.iconOnly, className)}
      style={curatorThemeStyle(curator)}
      role={isIcon ? 'img' : undefined}
      aria-label={isIcon ? `Куратор ${curator.name}` : undefined}
    >
      <span className={styles.hand} aria-hidden="true">
        <Hand />
      </span>

      {!isIcon && (
        <span className={styles.text}>
          <span className={styles.prefix}>Куратор</span>
          <span className={styles.name}>{curator.name}</span>
        </span>
      )}
    </span>
  );
}
