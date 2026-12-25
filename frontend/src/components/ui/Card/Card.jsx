import { cn } from '@/utils/cn';
import styles from './Card.module.css';

/**
 * Базовая поверхность-карточка.
 * interactive включает аккуратное поднятие при наведении.
 */
export function Card({ as: Component = 'div', interactive = false, className, children, ...rest }) {
  return (
    <Component
      className={cn(styles.card, interactive && styles.interactive, className)}
      {...rest}
    >
      {children}
    </Component>
  );
}
