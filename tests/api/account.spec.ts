// API tests: no browser. testUser = a real account, created through the API before each test and deleted after it.
import { test, expect } from '../../fixtures/api';
import { buildUser } from '../../test-data/users';

test('getUserDetailByEmail returns the details the account was created with', async ({ accountApi, testUser }) => {
  const result = await accountApi.getUserDetailByEmail(testUser.email);

  expect(result.responseCode).toBe(200);
  // compared field by field with OUR data: proves create stored everything, and read returns it
  expect(result.user).toMatchObject({
    name: testUser.name,
    email: testUser.email,
    title: testUser.title,
    first_name: testUser.firstName,
    last_name: testUser.lastName,
    address1: testUser.address,
    country: testUser.country,
    state: testUser.state,
    city: testUser.city,
    zipcode: testUser.zipcode,
  });
});

test('verifyLogin accepts the right password and rejects a wrong one', async ({ accountApi, testUser }) => {
  expect(await accountApi.verifyLogin(testUser.email, testUser.password)).toEqual({
    responseCode: 200,
    message: 'User exists!',
  });

  expect(await accountApi.verifyLogin(testUser.email, 'WrongPassword!')).toEqual({
    responseCode: 404,
    message: 'User not found!',
  });
});

test('updateAccount changes the details, and reading them back shows the change', async ({ accountApi, testUser }) => {
  // same account (same email and password), new address
  const moved = { ...testUser, address: '1 Mall Road', city: 'Lahore', state: 'Punjab', country: 'India' };

  const updated = await accountApi.updateAccount(moved);
  expect(updated).toEqual({ responseCode: 200, message: 'User updated!' });

  const after = await accountApi.getUserDetailByEmail(testUser.email);
  expect(after.user).toMatchObject({ address1: '1 Mall Road', city: 'Lahore', state: 'Punjab', country: 'India' });
  // ...and the fields we did NOT change are still there
  expect(after.user).toMatchObject({ name: testUser.name, first_name: testUser.firstName, zipcode: testUser.zipcode });
});

test('createAccount refuses an email that is already registered', async ({ accountApi, testUser }) => {
  // a different person, but the SAME email as the account that already exists
  const duplicate = buildUser({ name: 'Someone Else', email: testUser.email });

  expect(await accountApi.createAccount(duplicate)).toEqual({ responseCode: 400, message: 'Email already exists!' });
});

test('a deleted account is really gone', async ({ accountApi }) => {
  // This test owns its account's whole life, so it does NOT use the testUser fixture (that would delete it twice)
  const user = buildUser();
  expect((await accountApi.createAccount(user)).responseCode).toBe(201);

  expect(await accountApi.deleteAccount(user.email, user.password)).toEqual({
    responseCode: 200,
    message: 'Account deleted!',
  });

  // proof from two other endpoints: login no longer works, and the account can't be found
  expect((await accountApi.verifyLogin(user.email, user.password)).responseCode).toBe(404);
  expect((await accountApi.getUserDetailByEmail(user.email)).responseCode).toBe(404);
});
