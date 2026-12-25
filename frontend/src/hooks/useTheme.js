import { useThemeStore } from '@/store/useThemeStore';

/** Удобный хук для компонентов, которым нужно знать текущую тему. */
export function useTheme() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  return {
    theme,
    isDark: theme === 'dark',
    toggleTheme,
  };
}
