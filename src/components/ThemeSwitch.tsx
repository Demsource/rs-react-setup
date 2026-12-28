import { useTheme } from '../theme/ThemeContext';

export function ThemeSwitch() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button type="button" role="switch" aria-checked={theme === 'dark'} onClick={toggleTheme}>
      Dark theme
    </button>
  );
}
