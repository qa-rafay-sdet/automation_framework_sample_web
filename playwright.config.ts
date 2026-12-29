import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';

/**
 * Load settings from a local .env file, if there is one (copy .env.example to .env to start).
 * Built into Node (no dotenv package needed). On CI there is no .env file, so the defaults below apply.
 * A variable that is already set (e.g. BASE_URL=... npx playwright test) wins over the file.
 */
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

/* Which site to test. Change it in .env to point the same tests at another environment. */
const BASE_URL = process.env.BASE_URL ?? 'https://automationexercise.com';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry failed tests: 2 times on CI, 1 time on your own machine */
  retries: process.env.CI ? 2 : 1,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/products')`, and for API calls */
    baseURL: BASE_URL,

    /* This site marks elements with data-qa="...", so getByTestId() should look for that */
    testIdAttribute: 'data-qa',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /* Projects: the API tests run ONCE (no browser needed), the UI tests run in each of the 3 browsers */
  projects: [
    {
      name: 'api',
      testMatch: /tests[\\/]api[\\/].*\.spec\.ts$/,
    },

    {
      name: 'chromium',
      testIgnore: /tests[\\/]api[\\/]/,
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      testIgnore: /tests[\\/]api[\\/]/,
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      testIgnore: /tests[\\/]api[\\/]/,
      use: { ...devices['Desktop Safari'] },
    },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
