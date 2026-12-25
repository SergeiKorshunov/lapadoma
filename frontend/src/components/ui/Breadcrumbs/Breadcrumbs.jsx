import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import styles from './Breadcrumbs.module.css';

/**
 * items: [{ label: 'Главная', to: '/' }, ..., { label: 'Текущая страница' }]
 * Последний пункт выводится как текст без ссылки.
 */
export function Breadcrumbs({ items }) {
  return (
    <nav className={styles.nav} aria-label="Навигационная цепочка">
      <ol className={styles.list}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={`${item.label}-${index}`} className={styles.item}>
              {isLast ? (
                <span className={styles.current} aria-current="page">
                  {item.label}
                </span>
              ) : (
                <>
                  <Link className={styles.link} to={item.to}>
                    {item.label}
                  </Link>
                  <ChevronRight className={styles.separator} aria-hidden="true" />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
