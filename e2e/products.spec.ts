import { expect, test } from '@playwright/test';
import { addToCart, openShop, PRODUCTS_URL, stubProducts } from './helpers';

test('adds products to the cart', async ({ page }) => {
  await openShop(page);

  await addToCart(page, 'Shirt');
  await addToCart(page, 'Mug');
  await page.getByRole('button', { name: 'Cart summary: 2 items' }).click();

  const flyout = page.getByRole('region', { name: 'Cart summary' });
  await expect(flyout.getByText('Total: $15.50')).toBeVisible();
});

test('shows an error and recovers with "Try again"', async ({ page }) => {
  await stubProducts(page);
  // The newest route wins, so the first request fails and later ones succeed.
  await page.route(PRODUCTS_URL, (route) => route.fulfill({ status: 500 }), { times: 1 });
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText("We couldn't load the products.");

  await page.getByRole('button', { name: 'Try again' }).click();

  await expect(page.getByRole('heading', { name: 'Shirt' })).toBeVisible();
  await expect(page.getByRole('alert')).toBeHidden();
});
