import { test, expect } from '@playwright/test';
import { HeaderNav } from '../pages/HeaderNav';

// Before every test: block Google ad requests so pop-up ads can't steal our clicks
test.beforeEach(async ({ page }) => {
  await page.route(/googlesyndication|doubleclick|googleads|adservice/, (route) => route.abort());
});

test('visitor can open the products page from the top menu', async ({ page }) => {
  // STEP 1: open the site and confirm we are on the right one
  await page.goto('/');
  await expect(page).toHaveTitle(/Automation Exercise/);

  // STEP 2: click "Products" in the top menu, the way a user would
  await new HeaderNav(page).goToProducts();
  await expect(page).toHaveURL(/\/products/);

  // STEP 3: prove the products page really loaded
  await expect(page.getByRole('heading', { name: 'All Products' })).toBeVisible();
});

test('visitor can search for a product', async ({ page }) => {
  // STEP 1: go straight to the products page (no need to repeat the menu click)
  await page.goto('/products');

  // STEP 2: type a search word and submit, like a user would
  await page.getByPlaceholder('Search Product').fill('Top');
  await page.locator('#submit_search').click();

  // STEP 3: prove we are looking at search results, not the full list
  await expect(page.getByRole('heading', { name: 'Searched Products' })).toBeVisible();

  // STEP 4: prove a product we know matches "Top" is in the results
  await expect(page.locator('.productinfo').getByText('Blue Top', { exact: true })).toBeVisible();
});
