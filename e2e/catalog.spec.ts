import { expect, test } from '@playwright/test';
import { stubApi } from './helpers/stubApi.ts';

test.beforeEach(async ({ page }) => {
  await stubApi(page);
});

test('paginates the list and keeps the page in the URL', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL('/1');
  await expect(page.getByText('Page 1 of 3')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Rick 1', exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'Next' }).click();

  await expect(page).toHaveURL('/2');
  await expect(page.getByRole('link', { name: 'Rick 21' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Rick 1', exact: true })).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Character Catalog' })).toBeInViewport();

  await page.getByRole('link', { name: 'Previous' }).click();

  await expect(page).toHaveURL('/1');
  await expect(page.getByRole('link', { name: 'Rick 1', exact: true })).toBeVisible();
});

test('opens and closes a detail beside the list', async ({ page }) => {
  await page.goto('/2');
  const card = page.getByRole('link', { name: 'Rick 35' });
  const panel = page.getByRole('complementary', { name: 'Character details' });
  await expect(card).toBeVisible();
  await expect(panel).toBeHidden();

  await card.click();

  await expect(page).toHaveURL('/2/35');
  await expect(panel.getByRole('heading', { name: 'Rick 35' })).toBeInViewport();
  await expect(panel.getByText('Location 35')).toBeVisible();
  await expect(card).toBeInViewport();

  await panel.getByRole('link', { name: 'Close' }).click();

  await expect(page).toHaveURL('/2');
  await expect(panel).toBeHidden();
  await expect(card).toBeInViewport();
});

test('searches from page 1, shows no results and clears', async ({ page }) => {
  await page.goto('/3');
  const input = page.getByLabel('Search by name');

  await input.fill('morty');
  await page.getByRole('button', { name: 'Search' }).click();

  await expect(page).toHaveURL('/1?search=morty');
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Morty 2', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /^Rick/u })).toHaveCount(0);

  await page.getByRole('link', { name: 'Next' }).click();

  await expect(page).toHaveURL('/2?search=morty');
  await expect(page.getByText('Page 2 of 2')).toBeVisible();

  await input.fill('nobody');
  await input.press('Enter');

  await expect(page).toHaveURL('/1?search=nobody');
  await expect(page.getByText('No results for “nobody”.')).toBeVisible();

  await input.clear();
  await input.press('Enter');

  await expect(page).toHaveURL('/1');
  await expect(page.getByText('Page 1 of 3')).toBeVisible();
});

for (const path of ['/abc', '/1/2/3', '/99']) {
  test(`shows the 404 page at ${path} with a link back`, async ({ page }) => {
    await page.goto(path);

    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
    await expect(page).toHaveURL(path);

    await page.getByRole('link', { name: 'Back to the catalog' }).click();

    await expect(page).toHaveURL('/1');
    await expect(page.getByText('Page 1 of 3')).toBeVisible();
  });
}

test('restores the page, search and detail from a direct link and a reload', async ({ page }) => {
  const expectSameScreen = async () => {
    await expect(page).toHaveURL('/2/45?search=rick');
    await expect(page.getByText('Page 2 of 2')).toBeVisible();
    await expect(page.getByLabel('Search by name')).toHaveValue('rick');
    await expect(
      page.getByRole('complementary').getByRole('heading', { name: 'Rick 45' }),
    ).toBeVisible();
  };

  await page.goto('/2/45?search=rick');
  await expectSameScreen();

  await page.reload();
  await expectSameScreen();
});

test('goes back to the previous search', async ({ page }) => {
  await page.goto('/1');
  const input = page.getByLabel('Search by name');

  await input.fill('rick');
  await input.press('Enter');
  await expect(page.getByRole('link', { name: 'Rick 1', exact: true })).toBeVisible();
  await expect(page).toHaveURL('/1?search=rick');

  await input.fill('morty');
  await input.press('Enter');
  await expect(page.getByRole('link', { name: 'Morty 2', exact: true })).toBeVisible();
  await expect(page).toHaveURL('/1?search=morty');

  await page.goBack();

  await expect(page).toHaveURL('/1?search=rick');
  await expect(input).toHaveValue('rick');
  await expect(page.getByRole('link', { name: 'Rick 1', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /^Morty/u })).toHaveCount(0);
});
