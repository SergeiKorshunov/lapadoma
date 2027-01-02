import { PawPrint } from 'lucide-react';
import { withBasePath } from '@/utils/withBasePath';
import styles from './AuthLayout.module.css';

/**
 * Общий двухколоночный макет для страниц входа и регистрации.
 * Слева — иллюстрация с цитатой, справа — заголовок и форма (children).
 */
export function AuthLayout({
  title,
  subtitle,
  image,
  imageAlt,
  quote,
  children,
}) {
  return (
    <section className={styles.page} aria-labelledby="auth-title">
      <div className="container">
        <div className={styles.card}>
          <div className={styles.visual}>
            <img
              className={styles.image}
              src={withBasePath(image)}
              alt={imageAlt}
              width="900"
              height="720"
            />
            <div className={styles.overlay} aria-hidden="true" />

            <span className={styles.brandBadge}>
              <PawPrint aria-hidden="true" />
              ЛапаДома
            </span>

            <div className={styles.quoteWrap}>
              <span className={styles.quoteMark} aria-hidden="true">
                “
              </span>
              <blockquote className={styles.quote}>{quote}</blockquote>
              <p className={styles.quoteCaption}>приют для кошек и собак</p>
            </div>
          </div>

          <div className={styles.content}>
            <div className={styles.contentInner}>
              <p className={styles.kicker}>Личный кабинет</p>
              <h1 id="auth-title" className={styles.title}>
                {title}
              </h1>
              <p className={styles.subtitle}>{subtitle}</p>

              <div className={styles.formWrap}>{children}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
