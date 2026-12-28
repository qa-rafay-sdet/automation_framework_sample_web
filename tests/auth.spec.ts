import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HeaderNav } from '../pages/HeaderNav';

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
  const header = new HeaderNav(page);
  await expect(header.loggedInAs(name)).toBeVisible();

  // STEP 4: clean up — delete the account so we don't leave junk on the site
  await header.deleteAccount();
  await expect(page.getByTestId('account-deleted')).toBeVisible();
});

test.describe('login', () => {
  const name = 'Login User';
  const password = 'Test@12345';
  let email: string;

  // Before each login test: create a fresh account through the site's API (no browser needed)
  test.beforeEach(async ({ request }) => {
    email = `login.user.${Date.now()}@example.com`;
    const response = await request.post('/api/createAccount', {
      form: {
        name, email, password,
        title: 'Mr', birth_date: '10', birth_month: '5', birth_year: '1995',
        firstname: 'Login', lastname: 'User', company: 'QA',
        address1: '123 Test Street', address2: '', country: 'Canada',
        zipcode: 'M5V 2T6', state: 'Ontario', city: 'Toronto', mobile_number: '4165550123',
      },
    });
    expect((await response.json()).responseCode).toBe(201);
  });

  // After each login test (even a failed one): delete that account again
  test.afterEach(async ({ request }) => {
    await request.delete('/api/deleteAccount', { form: { email, password } });
  });

  test('registered user can log in and log out', async ({ page }) => {
    // STEP 1: log in with the account we just created
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(email, password);

    // STEP 2: prove we are logged in as the right person
    const header = new HeaderNav(page);
    await expect(header.loggedInAs(name)).toBeVisible();

    // STEP 3: log out and prove we're back on the login page
    await header.logout();
    await expect(page).toHaveURL(/\/login/);
    await expect(header.loggedInText).toBeHidden();
  });

  test('login fails with the wrong password', async ({ page }) => {
    // STEP 1: right email, wrong password
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(email, 'WrongPassword!');

    // STEP 2: prove the site shows an error and does NOT log us in
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(new HeaderNav(page).loggedInText).toBeHidden();
  });
});
