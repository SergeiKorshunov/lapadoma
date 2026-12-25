import { create } from 'zustand';

export const THEME_STORAGE_KEY = 'lapadoma:theme';

function normalizeTheme(value) {
  return value === 'dark' || value === 'light' ? value : null;
}

function readInitialTheme() {
  if (typeof document !== 'undefined') {
    const fromDocument = normalizeTheme(document.documentElement.dataset.theme);
    if (fromDocument) return fromDocument;
  }

  if (typeof window !== 'undefined') {
    try {
      const fromStorage = normalizeTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
      if (fromStorage) return fromStorage;
    } catch {
      // Если localStorage недоступен, просто остаёмся в дневной теме.
    }
  }

  return 'light';
}

function applyTheme(theme) {
  if (typeof document === 'undefined') return;

  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;

  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', theme === 'dark' ? '#151223' : '#F6F0E4');
  }
}

function persistTheme(theme) {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // В приватном режиме браузер может запретить запись — тема всё равно применится.
  }
}

const initialTheme = readInitialTheme();
applyTheme(initialTheme);

/**
 * Тема интерфейса: день/ночь.
 *
 * Значение хранится в localStorage (lapadoma:theme) и применяется
 * атрибутом data-theme на <html>. CSS-переменные в globals.css
 * переключают палитру без перезагрузки страницы.
 */
export const useThemeStore = create((set, get) => ({
  theme: initialTheme,

  setTheme: (nextTheme) => {
    const theme = normalizeTheme(nextTheme);
    if (!theme) return;

    persistTheme(theme);
    applyTheme(theme);
    set({ theme });
  },

  toggleTheme: () => {
    get().setTheme(get().theme === 'dark' ? 'light' : 'dark');
  },
}));

// Синхронизируем тему между открытыми вкладками.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== THEME_STORAGE_KEY) return;

    const theme = normalizeTheme(event.newValue);
    if (!theme || theme === useThemeStore.getState().theme) return;

    applyTheme(theme);
    useThemeStore.setState({ theme });
  });
}
