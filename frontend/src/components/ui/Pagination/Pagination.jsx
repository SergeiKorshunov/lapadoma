import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import styles from './Pagination.module.css';

/**
 * Постраничная навигация.
 * Это управляемые кнопки: родитель сообщает номер страницы, а хук
 * useAnimalFilters записывает его в URL.
 */
export function Pagination({ page, totalPages, onChange, className }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav className={cn(styles.nav, className)} aria-label="Постраничная навигация">
      <button
        type="button"
        className={styles.arrow}
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Предыдущая страница"
      >
        <ChevronLeft aria-hidden="true" />
      </button>

      <ul className={styles.pages}>
        {pages.map((pageNumber) => {
          const isCurrent = pageNumber === page;

          return (
            <li key={pageNumber}>
              <button
                type="button"
                className={cn(styles.page, isCurrent && styles.active)}
                onClick={() => onChange(pageNumber)}
                aria-label={`Страница ${pageNumber}`}
                aria-current={isCurrent ? 'page' : undefined}
              >
                {pageNumber}
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        className={styles.arrow}
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Следующая страница"
      >
        <ChevronRight aria-hidden="true" />
      </button>
    </nav>
  );
}
