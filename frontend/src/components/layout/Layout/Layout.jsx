import { Outlet } from 'react-router-dom';
import { CozyRoomScene } from '@/components/layout/CozyRoomScene/CozyRoomScene';
import { Header } from '@/components/layout/Header/Header';
import { Footer } from '@/components/layout/Footer/Footer';
import { ScrollToTop } from '@/components/routing/ScrollToTop/ScrollToTop';
import styles from './Layout.module.css';

/**
 * Общий каркас для всех страниц: шапка, контент, подвал.
 * Дочерние маршруты рендерятся в <Outlet />.
 */
export function Layout() {
  return (
    <div className={styles.shell}>
      <a className="skip-link" href="#main-content">
        Перейти к содержимому
      </a>

      <CozyRoomScene />
      <ScrollToTop />
      <Header />

      <main id="main-content" className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
