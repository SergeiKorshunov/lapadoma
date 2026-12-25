import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/utils/cn';
import styles from './ThemeToggle.module.css';

/**
 * Кнопка переключения дневного и ночного режима.
 * Иконка показывает, в какую тему переключится сайт по нажатию.
 */
export function ThemeToggle({ className }) {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? 'Включить дневной режим' : 'Включить ночной режим';

  return (
    <button
      type="button"
      className={cn(styles.toggle, className)}
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
    >
      <span className={styles.icon} aria-hidden="true">
        {isDark ? <Sun /> : <Moon />}
      </span>
    </button>
  );
}
