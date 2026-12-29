import { test as base } from '@playwright/test';
import { AccountApi } from '../api/AccountApi';
import { ProductsApi } from '../api/ProductsApi';
import { buildUser, type TestUser } from '../test-data/users';

// Fixtures that need NO browser: API clients, and test data created through the API.
// API tests import from HERE, so they never start a browser.
// UI tests import from ./index, which builds on these and adds pages and browser fixtures.
type ApiFixtures = {
  accountApi: AccountApi;
  productsApi: ProductsApi;
  testUser: TestUser; // a real account that exists on the site for the length of one test
};

export const test = base.extend<ApiFixtures>({
  // `request` = Playwright's HTTP client. It uses baseURL from the config, so paths start with /api/...
  accountApi: async ({ request }, use) => {
    await use(new AccountApi(request));
  },
  productsApi: async ({ request }, use) => {
    await use(new ProductsApi(request));
  },

  testUser: async ({ accountApi }, use, testInfo) => {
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

export { expect } from '@playwright/test';
