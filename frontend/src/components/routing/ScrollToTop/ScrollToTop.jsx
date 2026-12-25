import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * При переходе на новую страницу возвращает пользователя к началу.
 * Если в адресе есть якорь (#marina), прокручивает к нужному блоку
 * (например, к карточке куратора на /curators#marina).
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      const frame = requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return () => cancelAnimationFrame(frame);
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    return undefined;
  }, [hash, pathname]);

  return null;
}
