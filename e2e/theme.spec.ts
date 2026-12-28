import { expect, test } from '@playwright/test';
import { openShop } from './helpers';

test('switches the theme and remembers it after a reload', async ({ page }) => {
  await openShop(page);
  const html = page.locator('html');
  const themeSwitch = page.getByRole('switch', { name: 'Dark theme' });
  await expect(html).toHaveAttribute('data-theme', 'light');

  await themeSwitch.click();
  await expect(themeSwitch).toBeChecked();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  // Proves the stylesheet reacts to the attribute, which jsdom tests don't.
  await expect(html).toHaveCSS('color-scheme', 'dark');

  await page.reload();
  await expect(themeSwitch).toBeChecked();
  await expect(html).toHaveAttribute('data-theme', 'dark');
});
