export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'mini-shop-theme';

// Light is the default for a first visit, an invalid value or blocked storage.
export function loadTheme(): Theme {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Full or blocked storage: the theme still changes, it just isn't remembered.
  }
}
