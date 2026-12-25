export const THEME_STORAGE_KEY = 'lapadoma:theme';

export function normalizeTheme(value) {
  return value === 'dark' || value === 'light' ? value : null;
}

/** Тема до первого рендера: из data-theme (inline-скрипт) или localStorage. */
export function readInitialTheme() {
  if (typeof document !== 'undefined') {
    const fromDocument = normalizeTheme(document.documentElement.dataset.theme);
    if (fromDocument) return fromDocument;
  }

  if (typeof window !== 'undefined') {
    try {
      const fromStorage = normalizeTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
      if (fromStorage) return fromStorage;
    } catch {
      // localStorage недоступен — остаёмся в дневной теме.
    }
  }

  return 'light';
}

export function applyTheme(theme) {
  if (typeof document === 'undefined') return;

  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;

  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', theme === 'dark' ? '#151223' : '#F6F0E4');
  }
}

export function persistTheme(theme) {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Тема всё равно применится, даже если запись в localStorage запрещена.
  }
}
