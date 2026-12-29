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
  detectSiteDown: void; // gives the test nothing; it only watches, and explains failures
};

// The exact heading of the page the site serves INSTEAD of the real one when it has too many visitors
const OVERLOAD_TEXT = 'This website is under heavy load (queue full)';
// Cloudflare (in front of the site) shows "Error code 520" and similar when the site's server fails
const CLOUDFLARE_ERROR = /Error code 5\d\d/;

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

  // The practice site sometimes fails to serve a real page: it sends its "heavy load (queue full)" page,
  // or Cloudflare (in front of it) sends an error page such as "Error code 520". A test then fails with a
  // misleading error like "Logged in as ... not found". This fixture spots those pages and says so.
  detectSiteDown: [
    async ({ context }, use, testInfo) => {
      const problems: string[] = []; // e.g. "https://.../products (HTTP 520)"
      const checks: Promise<void>[] = [];

      // Look at every full PAGE the browser loads (not images, scripts or background calls)
      context.on('response', (response) => {
        if (response.request().resourceType() !== 'document') return;

        // 1. A server error (500 and up, e.g. Cloudflare's 520): known from the status alone, no body needed
        if (response.status() >= 500) {
          problems.push(`${response.url()} (HTTP ${response.status()})`);
          return;
        }

        // 2. The overload page comes with a normal status, so only its TEXT gives it away.
        // A file download (e.g. the invoice) is not a page. In WebKit, reading its body never finishes.
        if (response.headers()['content-disposition']?.includes('attachment')) return;
        checks.push(
          response
            .text()
            .then((body) => {
              if (body.includes(OVERLOAD_TEXT)) problems.push(`${response.url()} ("${OVERLOAD_TEXT}")`);
            })
            .catch(() => {}), // the body can be gone (e.g. a redirect): nothing to check then
        );
      });

      await use(); // the test runs here

      // Finish reading any bodies still in progress, but never wait more than 5 seconds:
      // this watcher only EXPLAINS failures, so it must never be able to cause one by hanging.
      await Promise.race([Promise.all(checks), new Promise((resolve) => setTimeout(resolve, 5_000))]);

      const failed = testInfo.status !== testInfo.expectedStatus;

      // 3. Fallback, only for a failed test: look at what is ON SCREEN right now, in every tab and frame.
      // This catches a bad page even if it reached the browser in a way the listener above didn't see.
      if (failed && problems.length === 0) {
        const lookAtScreen = async () => {
          for (const frame of context.pages().flatMap((p) => p.frames())) {
            const html = await frame.content().catch(() => '');
            if (html.includes(OVERLOAD_TEXT)) problems.push(`${frame.url()} ("${OVERLOAD_TEXT}" on screen)`);
            else if (CLOUDFLARE_ERROR.test(html)) problems.push(`${frame.url()} (Cloudflare error page on screen)`);
          }
        };
        await Promise.race([lookAtScreen(), new Promise((resolve) => setTimeout(resolve, 5_000))]);
      }

      if (problems.length === 0) return;

      const where = problems.join(', ');
      // Always visible in the HTML report, even if a retry passed
      testInfo.annotations.push({ type: 'site down', description: where });

      // Only when the test FAILED: add a second, clear error next to the misleading one
      if (failed) {
        throw new Error(
          `The site did not serve a real page: ${where}. ` +
            'This failure is most likely the site, not a bug in the test. A retry usually passes.',
        );
      }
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
