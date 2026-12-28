// The ONE home for user test data: its shape (types) and how to build it.
// Page objects, API clients, fixtures and tests all import from here.

// What the "Enter Account Information" signup form needs.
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

// A complete user: the form's details, plus the name and email of the first signup form.
export type TestUser = AccountDetails & {
  name: string;
  email: string;
};

// A unique email every call: time + random letters, so even 2 parallel workers
// creating users in the same millisecond get different emails.
export function uniqueEmail(prefix = 'test.user'): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}.${Date.now()}.${random}@example.com`;
}

// Build a valid user with sensible defaults. Change only what a test cares about:
//   buildUser()                         -> a normal user
//   buildUser({ name: 'Signup User' })  -> same, with a different name
//   buildUser({ country: 'India' })     -> same, from another country
export function buildUser(overrides: Partial<TestUser> = {}): TestUser {
  return {
    name: 'Test User',
    email: uniqueEmail(),
    password: 'Test@12345',
    title: 'Mr',
    birthDay: '10',
    birthMonth: 'May',
    birthYear: '1995',
    firstName: 'Test',
    lastName: 'User',
    address: '123 Test Street',
    country: 'Canada',
    state: 'Ontario',
    city: 'Toronto',
    zipcode: 'M5V 2T6',
    mobileNumber: '4165550123',
    ...overrides, // anything passed in replaces the default with the same name
  };
}
