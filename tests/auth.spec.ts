import { test, expect } from '../fixtures';
import { buildUser } from '../test-data/users';

test('new visitor can sign up for an account', async ({ page, signupPage, headerNav }) => {
  // Data only, NOT the testUser fixture: this test must create the account itself, through the form
  const user = buildUser({ name: 'Signup User' });

  // STEP 1: open the login page and fill the "New User Signup!" form
  await signupPage.goto();
  await signupPage.startSignup(user.name, user.email);

  // STEP 2: the second form appears — fill in the account details and submit
  await expect(signupPage.accountInfoHeading).toBeVisible();
  await signupPage.fillAccountDetails(user);
  await signupPage.createAccount();

  // STEP 3: prove the account was created and we are logged in
  await expect(signupPage.accountCreatedHeading).toBeVisible();
  await signupPage.continueButton.click();
  await expect(headerNav.loggedInAs(user.name)).toBeVisible();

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
