import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, PawPrint, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui';
import { ThemeToggle } from '@/components/layout/ThemeToggle/ThemeToggle';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/utils/cn';
import { getInitials } from '@/utils/getInitials';
import styles from './Header.module.css';

/**
 * Шапка сайта.
 * Авторизация приходит из Zustand через хук useAuth, а не из мок-объекта.
 * Единственное локальное состояние — открыто ли мобильное меню.
 */
export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const initials = getInitials(user?.name);
  const closeMenu = () => setIsMenuOpen(false);

  const navLinkClass = ({ isActive }) => cn(styles.navLink, isActive && styles.navLinkActive);

  const handleLogout = async () => {
    await logout();
    closeMenu();
    navigate('/', { replace: true });
  };

  return (
    <header className={styles.header}>
      <div className={cn('container', styles.inner)}>
        <Link to="/" className={styles.logo} onClick={closeMenu} aria-label="ЛапаДома — на главную">
          <span className={styles.logoMark} aria-hidden="true">
            <PawPrint size={22} strokeWidth={2.2} />
          </span>
          <span className={styles.logoText}>
            <span className={styles.logoName}>ЛапаДома</span>
            <span className={styles.logoTagline}>приют для кошек и собак</span>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="Основная навигация">
          <NavLink to="/" end className={navLinkClass}>
            Найти питомца
          </NavLink>
          <NavLink to="/map" className={navLinkClass}>
            Карта
          </NavLink>
          <NavLink to="/curators" className={navLinkClass}>
            Кураторы
          </NavLink>
          <NavLink to="/help" className={navLinkClass}>
            Помогите нам
          </NavLink>
          <NavLink to="/account" className={navLinkClass}>
            Личный кабинет
          </NavLink>
        </nav>

        <div className={styles.actions}>
          {isAuthenticated ? (
            <>
              <Link
                to="/account"
                className={styles.user}
                onClick={closeMenu}
                aria-label={`Личный кабинет: ${user.name}`}
              >
                <span className={styles.avatar} aria-hidden="true">
                  {initials}
                </span>
                <span className={styles.userMeta}>
                  <span className={styles.userGreeting}>Здравствуйте,</span>
                  <span className={styles.userName}>{user.name}</span>
                </span>
              </Link>

              <Button
                as={Link}
                to="/account/animals/new"
                size="sm"
                leftIcon={Plus}
                className={styles.cta}
                onClick={closeMenu}
              >
                Пристроить питомца
              </Button>

              <button
                type="button"
                className={styles.logout}
                onClick={handleLogout}
                aria-label="Выйти из аккаунта"
                title="Выйти из аккаунта"
              >
                <LogOut aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={styles.loginLink} onClick={closeMenu}>
                Войти
              </NavLink>
              <Button
                as={Link}
                to="/register"
                size="sm"
                leftIcon={Plus}
                className={styles.cta}
                onClick={closeMenu}
              >
                Пристроить питомца
              </Button>
            </>
          )}

          <ThemeToggle />

          <button
            type="button"
            className={styles.burger}
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
          >
            {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div id="mobile-menu" className={styles.mobileMenu}>
          <nav className={cn('container', styles.mobileNav)} aria-label="Мобильная навигация">
            {isAuthenticated && (
              <Link
                to="/account"
                className={styles.mobileUser}
                onClick={closeMenu}
              >
                <span className={cn(styles.avatar, styles.mobileAvatar)} aria-hidden="true">
                  {initials}
                </span>
                <span className={styles.mobileUserText}>
                  <span className={styles.userGreeting}>Личный кабинет</span>
                  <span className={styles.userName}>{user.name}</span>
                </span>
              </Link>
            )}

            <NavLink to="/" end className={styles.mobileLink} onClick={closeMenu}>
              Найти питомца
            </NavLink>
            <NavLink to="/map" className={styles.mobileLink} onClick={closeMenu}>
              Карта
            </NavLink>
            <NavLink to="/curators" className={styles.mobileLink} onClick={closeMenu}>
              Кураторы
            </NavLink>
            <NavLink to="/help" className={styles.mobileLink} onClick={closeMenu}>
              Помогите нам
            </NavLink>
            <NavLink to="/account" className={styles.mobileLink} onClick={closeMenu}>
              Личный кабинет
            </NavLink>
            {!isAuthenticated && (
              <NavLink to="/login" className={styles.mobileLink} onClick={closeMenu}>
                Войти
              </NavLink>
            )}

            <Button
              as={Link}
              to={isAuthenticated ? '/account/animals/new' : '/register'}
              leftIcon={Plus}
              fullWidth
              className={styles.mobileCta}
              onClick={closeMenu}
            >
              Пристроить питомца
            </Button>

            {isAuthenticated && (
              <Button
                type="button"
                variant="ghost"
                leftIcon={LogOut}
                fullWidth
                onClick={handleLogout}
                className={styles.mobileLogout}
              >
                Выйти из аккаунта
              </Button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
