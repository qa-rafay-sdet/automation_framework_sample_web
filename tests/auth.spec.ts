import { test, expect } from '@playwright/test';

// Same ad blocker as in home.spec.ts (we'll remove this copy-paste later with a fixture)
test.beforeEach(async ({ page }) => {
  await page.route(/googlesyndication|doubleclick|googleads|adservice/, (route) => route.abort());
});

test('new visitor can sign up for an account', async ({ page }) => {
  // A unique email every run, because the site won't allow the same email twice
  const name = 'Test User';
  const email = `test.user.${Date.now()}@example.com`;

  // STEP 1: open the login page and fill the "New User Signup!" form
  await page.goto('/login');
  await page.getByTestId('signup-name').fill(name);
  await page.getByTestId('signup-email').fill(email);
  await page.getByTestId('signup-button').click();

  // STEP 2: the second form appears — fill in the account details
  await expect(page.getByText('Enter Account Information')).toBeVisible();
  await page.getByLabel('Mr.').check();
  await page.getByTestId('password').fill('Test@12345');
  await page.getByTestId('days').selectOption('10');
  await page.getByTestId('months').selectOption('May');
  await page.getByTestId('years').selectOption('1995');
  await page.getByTestId('first_name').fill('Test');
  await page.getByTestId('last_name').fill('User');
  await page.getByTestId('address').fill('123 Test Street');
  await page.getByTestId('country').selectOption('Canada');
  await page.getByTestId('state').fill('Ontario');
  await page.getByTestId('city').fill('Toronto');
  await page.getByTestId('zipcode').fill('M5V 2T6');
  await page.getByTestId('mobile_number').fill('4165550123');
  await page.getByTestId('create-account').click();

  // STEP 3: prove the account was created and we are logged in
  await expect(page.getByTestId('account-created')).toBeVisible();
  await page.getByTestId('continue-button').click();
  await expect(page.getByText(`Logged in as ${name}`)).toBeVisible();

  // STEP 4: clean up — delete the account so we don't leave junk on the site
  await page.getByRole('link', { name: 'Delete Account' }).click();
  await expect(page.getByTestId('account-deleted')).toBeVisible();
});
