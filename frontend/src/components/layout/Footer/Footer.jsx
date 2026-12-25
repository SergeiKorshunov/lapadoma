import { Link } from 'react-router-dom';
import { PawPrint } from 'lucide-react';
import { SHELTER_CONTACT } from '@/data/reference';
import { cn } from '@/utils/cn';
import styles from './Footer.module.css';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={cn('container', styles.top)}>
        <div className={styles.brand}>
          <Link to="/" className={styles.logo} aria-label="ЛапаДома — на главную">
            <span className={styles.logoMark} aria-hidden="true">
              <PawPrint size={22} strokeWidth={2.2} />
            </span>
            <span className={styles.logoName}>ЛапаДома</span>
          </Link>
          <p className={styles.about}>
            Помогаем кошкам и собакам из Крыма найти человека, рядом с которым
            можно спать, играть и просто быть дома.
          </p>
        </div>

        <div className={styles.column}>
          <h2 className={styles.title}>Приют</h2>
          <nav className={styles.links} aria-label="Разделы сайта">
            <Link to="/">Найти питомца</Link>
            <Link to="/map">Карта</Link>
            <Link to="/curators">Кураторы</Link>
            <Link to="/help">Помогите нам</Link>
            <Link to="/account">Личный кабинет</Link>
            <Link to="/account/animals/new">Пристроить питомца</Link>
          </nav>
        </div>

        <div className={styles.column}>
          <h2 className={styles.title}>Пользователям</h2>
          <nav className={styles.links} aria-label="Вход и регистрация">
            <Link to="/login">Вход</Link>
            <Link to="/register">Регистрация</Link>
          </nav>
        </div>

        <div className={styles.column}>
          <h2 className={styles.title}>Контакты</h2>
          <address className={styles.contacts}>
            <a href={SHELTER_CONTACT.phoneHref}>{SHELTER_CONTACT.phoneLabel}</a>
            <a href={`mailto:${SHELTER_CONTACT.email}`}>{SHELTER_CONTACT.email}</a>
            <span>{SHELTER_CONTACT.city}</span>
          </address>
        </div>
      </div>

      <div className={cn('container', styles.bottom)}>
        <p>© {year} «ЛапаДома». Учебный проект.</p>
        <p>Сделано с заботой о тех, кто ждёт встречи.</p>
      </div>
    </footer>
  );
}
