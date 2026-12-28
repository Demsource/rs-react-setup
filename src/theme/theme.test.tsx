import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeSwitch } from '../components/ThemeSwitch';
import { ThemeProvider } from './ThemeProvider';
import { THEME_STORAGE_KEY } from './themeStorage';

function renderSwitch() {
  return render(
    <ThemeProvider>
      <ThemeSwitch />
    </ThemeProvider>,
  );
}

const themeSwitch = () => screen.getByRole('switch', { name: 'Dark theme' });
const themeAttribute = () => document.documentElement.dataset.theme;

const blocked = () => {
  throw new Error('Storage is blocked');
};

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

describe('theme switch', () => {
  it('starts light', () => {
    renderSwitch();
    expect(themeSwitch()).not.toBeChecked();
    expect(themeAttribute()).toBe('light');
  });

  it('switches to dark and back with the keyboard', async () => {
    const user = userEvent.setup();
    renderSwitch();

    await user.tab();
    await user.keyboard(' ');
    expect(themeSwitch()).toBeChecked();
    expect(themeAttribute()).toBe('dark');

    await user.keyboard('{Enter}');
    expect(themeSwitch()).not.toBeChecked();
    expect(themeAttribute()).toBe('light');
  });
});

describe('saved theme', () => {
  it('remembers the last choice after a reload', async () => {
    const user = userEvent.setup();
    const { unmount } = renderSwitch();
    await user.click(themeSwitch());
    unmount();
    delete document.documentElement.dataset.theme;

    renderSwitch();

    expect(themeSwitch()).toBeChecked();
    expect(themeAttribute()).toBe('dark');
  });

  it('starts light when the saved value is invalid', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'purple');
    renderSwitch();
    expect(themeAttribute()).toBe('light');
  });

  it('still works when storage throws', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
    const user = userEvent.setup();
    renderSwitch();
    expect(themeAttribute()).toBe('light');

    await user.click(themeSwitch());

    expect(themeAttribute()).toBe('dark');
  });
});

describe('useTheme', () => {
  it('throws a clear error outside the provider', () => {
    // React also logs the error; keep the test output clean.
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<ThemeSwitch />)).toThrow('useTheme must be used inside ThemeProvider');
  });
});
