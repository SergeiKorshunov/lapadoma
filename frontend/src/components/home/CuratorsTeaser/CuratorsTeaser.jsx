import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CuratorMark } from '@/components/ui';
import { useCurators } from '@/hooks/useCurators';
import { curatorThemeStyle } from '@/utils/curatorTheme';
import { withBasePath } from '@/utils/withBasePath';
import styles from './CuratorsTeaser.module.css';

/**
 * Короткий блок на главной: знакомит с людьми приюта и ведёт на /curators.
 * Весь набор кураторов — три человека, как и договаривались.
 */
export function CuratorsTeaser() {
  const { curators } = useCurators();

  if (curators.length === 0) return null;

  return (
    <section className={styles.section} aria-labelledby="curators-teaser-title">
      <div className="container">
        <div className={styles.head}>
          <div>
            <p className={styles.kicker}>Люди приюта</p>
            <h2 id="curators-teaser-title" className={styles.title}>
              За каждым питомцем — человек
            </h2>
          </div>
          <Link to="/curators" className={styles.allLink}>
            Все кураторы
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>

        <div className={styles.grid}>
          {curators.map((curator) => (
            <Link
              key={curator.id}
              to={`/curators#${curator.id}`}
              className={styles.card}
              style={curatorThemeStyle(curator)}
              aria-label={`Куратор ${curator.name} — ${curator.role}. Открыть страницу кураторов`}
            >
              <span className={styles.portraitWrap}>
                <img
                  className={styles.portrait}
                  src={withBasePath(curator.image)}
                  alt=""
                  width="900"
                  height="720"
                  loading="lazy"
                  decoding="async"
                />
              </span>

              <span className={styles.body}>
                <CuratorMark curator={curator} />
                <span className={styles.role}>{curator.role}</span>
              </span>

              <span className={styles.arrow} aria-hidden="true">
                <ArrowUpRight />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
