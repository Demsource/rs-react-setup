import { expect, test } from '@playwright/test';
import { addToCart, goToCart, openShop } from './helpers';

test.beforeEach(async ({ page }) => {
  await openShop(page);
  await addToCart(page, 'Mug');
});

test('changes the quantity and updates the total', async ({ page }) => {
  await goToCart(page);
  const quantity = page.getByRole('status', { name: 'Quantity: Mug' });

  await page.getByRole('button', { name: 'Increase quantity: Mug' }).click();
  await expect(quantity).toHaveText('2');
  await expect(page.getByText('Cart total: $11.00')).toBeVisible();

  await page.getByRole('button', { name: 'Decrease quantity: Mug' }).click();
  await expect(quantity).toHaveText('1');
  await expect(page.getByText('Cart total: $5.50')).toBeVisible();
});

test('keeps the cart and the open flyout across navigation', async ({ page }) => {
  await page.getByRole('button', { name: 'Cart summary: 1 item' }).click();
  const flyout = page.getByRole('region', { name: 'Cart summary' });

  await goToCart(page);
  // Only the cart page has this heading and the quantity, so these prove the page changed.
  await expect(page.getByRole('heading', { name: 'Cart', exact: true })).toBeVisible();
  await expect(page.getByRole('status', { name: 'Quantity: Mug' })).toHaveText('1');
  await expect(flyout.getByText('Total: $5.50')).toBeVisible();

  await page.getByRole('link', { name: 'Products' }).click();
  await expect(page.getByRole('button', { name: 'Add to cart: Mug' })).toBeVisible();
  await expect(flyout.getByText('Total: $5.50')).toBeVisible();
});

test('restores the cart after a reload', async ({ page }) => {
  await goToCart(page);
  await page.getByRole('button', { name: 'Increase quantity: Mug' }).click();
  await expect(page.getByText('Cart total: $11.00')).toBeVisible();

  await page.reload();

  await expect(page.getByRole('status', { name: 'Quantity: Mug' })).toHaveText('2');
  await expect(page.getByText('Cart total: $11.00')).toBeVisible();
});
