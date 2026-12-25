import { useDispatch, useSelector } from 'react-redux';
import { toggleTheme as toggleThemeAction } from '@/store/slices/themeSlice';

/** Удобный хук для компонентов, которым нужно знать текущую тему. */
export function useTheme() {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.theme.theme);

  return {
    theme,
    isDark: theme === 'dark',
    toggleTheme: () => dispatch(toggleThemeAction()),
  };
}
