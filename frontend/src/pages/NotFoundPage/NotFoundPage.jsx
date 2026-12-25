import { Link } from 'react-router-dom';
import { Home, PawPrint } from 'lucide-react';
import { Button } from '@/components/ui';
import styles from './NotFoundPage.module.css';

/**
 * Используется и как маршрут «*», и как дружелюбная заглушка,
 * если питомец с указанным id не найден.
 */
export function NotFoundPage({
  title = 'Кажется, этот след потерялся',
  description = 'Такой страницы нет или она была перемещена. Но в приюте всё ещё ждут встречи — давайте вернёмся к тем, кто ищет дом.',
}) {
  return (
    <section className={styles.page} aria-labelledby="not-found-title">
      <title>{`${title} — ЛапаДома`}</title>

      <div className="container">
        <div className={styles.inner}>
          <div className={styles.art} aria-hidden="true">
            <span className={styles.code}>404</span>
            <span className={styles.paw}>
              <PawPrint />
            </span>
          </div>

          <p className={styles.kicker}>Страница не найдена</p>
          <h1 id="not-found-title" className={styles.title}>
            {title}
          </h1>
          <p className={styles.text}>{description}</p>

          <div className={styles.actions}>
            <Button as={Link} to="/" size="lg" leftIcon={Home}>
              На главную
            </Button>
            <Button as={Link} to="/account" variant="secondary" size="lg">
              В личный кабинет
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
