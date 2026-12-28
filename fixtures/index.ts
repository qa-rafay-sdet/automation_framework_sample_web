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

// Fixtures that run for EVERY test automatically. A test never asks for them by name.
type AutoFixtures = {
  blockAds: void; // gives the test nothing; it only does setup
};

// Google ad servers. Their full-screen pop-up ads (#google_vignette) used to steal our clicks.
const AD_SERVERS = /googlesyndication|doubleclick|googleads|adservice/;

// Our own `test`: Playwright's test, EXTENDED with the fixtures above.
// Page object fixtures are built only when a test asks for them by name, e.g. async ({ loginPage }) => ...
export const test = base.extend<PageFixtures & AutoFixtures>({
  // [fixture function, options]: { auto: true } makes it run for every test without being asked for
  blockAds: [
    async ({ context }, use) => {
      // context = the whole browser window, so ads are blocked in every tab and pop-up it opens
      await context.route(AD_SERVERS, (route) => route.abort());
      await use();
    },
    { auto: true },
  ],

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
