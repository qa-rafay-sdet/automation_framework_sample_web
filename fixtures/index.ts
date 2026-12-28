import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { SignupPage } from '../pages/SignupPage';
import { HeaderNav } from '../pages/HeaderNav';
import { ProductsPage } from '../pages/ProductsPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';

// The list of our own fixtures: their names, and what type each one gives the test
type PageFixtures = {
  loginPage: LoginPage;
  signupPage: SignupPage;
  headerNav: HeaderNav;
  productsPage: ProductsPage;
  productDetailsPage: ProductDetailsPage;
};

// Our own `test`: Playwright's test, EXTENDED with the page objects above.
// Each fixture is built only when a test asks for it by name, e.g. async ({ loginPage }) => ...
export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  signupPage: async ({ page }, use) => {
    await use(new SignupPage(page));
  },
  headerNav: async ({ page }, use) => {
    await use(new HeaderNav(page));
  },
  productsPage: async ({ page }, use) => {
    await use(new ProductsPage(page));
  },
  productDetailsPage: async ({ page }, use) => {
    await use(new ProductDetailsPage(page));
  },
});

// Re-export expect, so tests import BOTH test and expect from this one file
export { expect } from '@playwright/test';
