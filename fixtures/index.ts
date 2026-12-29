import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { SignupPage } from '../pages/SignupPage';
import { HeaderNav } from '../pages/HeaderNav';
import { ProductsPage } from '../pages/ProductsPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { PaymentPage } from '../pages/PaymentPage';
import { AccountApi } from '../api/AccountApi';
import { buildUser, type TestUser } from '../test-data/users';

// The list of our own fixtures: their names, and what type each one gives the test
type PageFixtures = {
  loginPage: LoginPage;
  signupPage: SignupPage;
  headerNav: HeaderNav;
  productsPage: ProductsPage;
  productDetailsPage: ProductDetailsPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  paymentPage: PaymentPage;
};

// Fixtures that prepare DATA a test needs, and clean it up afterwards
type DataFixtures = {
  testUser: TestUser; // a real account that exists on the site for the length of one test
};

// Fixtures that run for EVERY test automatically. A test never asks for them by name.
type AutoFixtures = {
  blockAds: void; // gives the test nothing; it only does setup
};

// Google ad servers. Their full-screen pop-up ads (#google_vignette) used to steal our clicks.
const AD_SERVERS = /googlesyndication|doubleclick|googleads|adservice/;

// Our own `test`: Playwright's test, EXTENDED with the fixtures above.
// Page object fixtures are built only when a test asks for them by name, e.g. async ({ loginPage }) => ...
export const test = base.extend<PageFixtures & DataFixtures & AutoFixtures>({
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
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  paymentPage: async ({ page }, use) => {
    await use(new PaymentPage(page));
  },

  testUser: async ({ request }, use, testInfo) => {
    const accountApi = new AccountApi(request);
    const user = buildUser(); // valid defaults + a unique email

    // SETUP: create the account. If this fails, the test doesn't run, and the error says why.
    const created = await accountApi.createAccount(user);
    if (created.responseCode !== 201) {
      throw new Error(`Could not create test user ${user.email}: ${created.responseCode} ${created.message}`);
    }

    // hand the user to the test, and wait here until the test is finished
    await use(user);

    // CLEANUP: runs even if the test failed. A failed delete must not fail a test that passed,
    // so it becomes a warning in the HTML report instead.
    try {
      const deleted = await accountApi.deleteAccount(user.email, user.password);
      if (deleted.responseCode !== 200) {
        throw new Error(`${deleted.responseCode} ${deleted.message}`);
      }
    } catch (error) {
      testInfo.annotations.push({
        type: 'warning',
        description: `Test user ${user.email} was not deleted: ${error}`,
      });
    }
  },
});

// Re-export expect, so tests import BOTH test and expect from this one file
export { expect } from '@playwright/test';
