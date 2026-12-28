import { type Page, type Locator } from '@playwright/test';

// The shape of the data the "Enter Account Information" form needs.
// A `type` doesn't run any code: it only lets TypeScript check we passed every field, spelled right.
export type AccountDetails = {
  title: 'Mr' | 'Mrs'; // only these two values are allowed
  password: string;
  birthDay: string;    // '1' to '31'
  birthMonth: string;  // 'January' to 'December'
  birthYear: string;   // e.g. '1995'
  firstName: string;
  lastName: string;
  address: string;
  country: string;     // must be one of the site's dropdown options, e.g. 'Canada'
  state: string;
  city: string;
  zipcode: string;
  mobileNumber: string;
};

// The whole signup flow: the "New User Signup!" form on /login,
// then the "Enter Account Information" form, then the "Account Created!" page.
export class SignupPage {
  readonly page: Page;

  // Form 1: "New User Signup!"
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly signupButton: Locator;

  // Form 2: "Enter Account Information"
  readonly accountInfoHeading: Locator;
  readonly createAccountButton: Locator;

  // After submitting: "Account Created!"
  readonly accountCreatedHeading: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.nameInput = page.getByTestId('signup-name');
    this.emailInput = page.getByTestId('signup-email');
    this.signupButton = page.getByTestId('signup-button');
    this.accountInfoHeading = page.getByText('Enter Account Information');
    this.createAccountButton = page.getByTestId('create-account');
    this.accountCreatedHeading = page.getByTestId('account-created');
    this.continueButton = page.getByTestId('continue-button');
  }

  async goto() {
    await this.page.goto('/login');
  }

  // Form 1
  async startSignup(name: string, email: string) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.signupButton.click();
  }

  // Form 2: fill every field from one AccountDetails object, then submit
  async fillAccountDetails(details: AccountDetails) {
    await this.page.getByLabel(`${details.title}.`, { exact: true }).check();
    await this.page.getByTestId('password').fill(details.password);
    await this.page.getByTestId('days').selectOption(details.birthDay);
    await this.page.getByTestId('months').selectOption(details.birthMonth);
    await this.page.getByTestId('years').selectOption(details.birthYear);
    await this.page.getByTestId('first_name').fill(details.firstName);
    await this.page.getByTestId('last_name').fill(details.lastName);
    await this.page.getByTestId('address').fill(details.address);
    await this.page.getByTestId('country').selectOption(details.country);
    await this.page.getByTestId('state').fill(details.state);
    await this.page.getByTestId('city').fill(details.city);
    await this.page.getByTestId('zipcode').fill(details.zipcode);
    await this.page.getByTestId('mobile_number').fill(details.mobileNumber);
  }

  async createAccount() {
    await this.createAccountButton.click();
  }
}
