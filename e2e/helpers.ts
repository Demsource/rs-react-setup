import type { Page } from '@playwright/test';

export const PRODUCTS_URL = 'https://fakestoreapi.com/products';

// A 1x1 image written inline, so the browser downloads nothing.
const image = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const products = [
  { id: 1, title: 'Shirt', price: 10, image },
  { id: 2, title: 'Mug', price: 5.5, image },
];

// Must run before page.goto, or the first request reaches the real API.
export async function stubProducts(page: Page) {
  await page.route(PRODUCTS_URL, (route) => route.fulfill({ json: products }));
}

export async function openShop(page: Page) {
  await stubProducts(page);
  await page.goto('/');
}

export async function addToCart(page: Page, title: string) {
  await page.getByRole('button', { name: `Add to cart: ${title}` }).click();
}

// Clicks the link, because page.goto would reload the whole app.
export async function goToCart(page: Page) {
  await page.getByRole('link', { name: 'Cart' }).click();
}
