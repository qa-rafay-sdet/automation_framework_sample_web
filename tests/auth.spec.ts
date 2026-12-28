import { test, expect } from '../fixtures';
import { type AccountDetails } from '../pages/SignupPage';

test('new visitor can sign up for an account', async ({ page, signupPage, headerNav }) => {
  // A unique email every run, because the site won't allow the same email twice
  const name = 'Test User';
  const email = `test.user.${Date.now()}@example.com`;
  const details: AccountDetails = {
    title: 'Mr',
    password: 'Test@12345',
    birthDay: '10', birthMonth: 'May', birthYear: '1995',
    firstName: 'Test', lastName: 'User',
    address: '123 Test Street', country: 'Canada', state: 'Ontario',
    city: 'Toronto', zipcode: 'M5V 2T6', mobileNumber: '4165550123',
  };

  // STEP 1: open the login page and fill the "New User Signup!" form
  await signupPage.goto();
  await signupPage.startSignup(name, email);

  // STEP 2: the second form appears — fill in the account details and submit
  await expect(signupPage.accountInfoHeading).toBeVisible();
  await signupPage.fillAccountDetails(details);
  await signupPage.createAccount();

  // STEP 3: prove the account was created and we are logged in
  await expect(signupPage.accountCreatedHeading).toBeVisible();
  await signupPage.continueButton.click();
  await expect(headerNav.loggedInAs(name)).toBeVisible();

  // STEP 4: clean up — delete the account so we don't leave junk on the site
  await headerNav.deleteAccount();
  await expect(page.getByTestId('account-deleted')).toBeVisible();
});

// testUser = a real account, created through the API before the test and deleted after it
test.describe('login', () => {
  test('registered user can log in and log out', async ({ page, loginPage, headerNav, testUser }) => {
    // STEP 1: log in with the account the testUser fixture created for us
    await loginPage.goto();
    await loginPage.login(testUser.email, testUser.password);

    // STEP 2: prove we are logged in as the right person
    await expect(headerNav.loggedInAs(testUser.name)).toBeVisible();

    // STEP 3: log out and prove we're back on the login page
    await headerNav.logout();
    await expect(page).toHaveURL(/\/login/);
    await expect(headerNav.loggedInText).toBeHidden();
  });

  test('login fails with the wrong password', async ({ loginPage, headerNav, testUser }) => {
    // STEP 1: right email, wrong password
    await loginPage.goto();
    await loginPage.login(testUser.email, 'WrongPassword!');

    // STEP 2: prove the site shows an error and does NOT log us in
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(headerNav.loggedInText).toBeHidden();
  });
});
