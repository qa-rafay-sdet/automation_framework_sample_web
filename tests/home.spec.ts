import { test, expect } from '@playwright/test';
import { HeaderNav } from '../pages/HeaderNav';
import { ProductsPage } from '../pages/ProductsPage';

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
  await expect(new ProductsPage(page).allProductsHeading).toBeVisible();
});

test('visitor can search for a product', async ({ page }) => {
  const productsPage = new ProductsPage(page);

  // STEP 1: go straight to the products page (no need to repeat the menu click)
  await productsPage.goto();

  // STEP 2: type a search word and submit, like a user would
  await productsPage.search('Top');

  // STEP 3: prove we are looking at search results, not the full list
  await expect(productsPage.searchedProductsHeading).toBeVisible();

  // STEP 4: prove a product we know matches "Top" is in the results
  await expect(productsPage.productNamed('Blue Top')).toBeVisible();
});
