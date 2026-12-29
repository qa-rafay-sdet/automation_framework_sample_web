import { type APIRequestContext } from '@playwright/test';
import { type TestUser } from '../test-data/users';
import { readResult, type ApiResult } from './apiResult';

// An account as the API returns it (getUserDetailByEmail). Note the API's own names: first_name, birth_day, ...
export type ApiUser = {
  id: number;
  name: string;
  email: string;
  title: string;
  birth_day: string;
  birth_month: string;
  birth_year: string;
  first_name: string;
  last_name: string;
  company: string;
  address1: string;
  address2: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
};

// The UI form uses month names ('May'), but the API wants month numbers ('5')
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// Our TestUser in the API's field names. Create and update send the same fields, so they share this.
function accountForm(user: TestUser) {
  return {
    name: user.name,
    email: user.email,
    password: user.password,
    title: user.title,
    birth_date: user.birthDay,
    birth_month: String(MONTHS.indexOf(user.birthMonth) + 1),
    birth_year: user.birthYear,
    firstname: user.firstName,
    lastname: user.lastName,
    company: '',
    address1: user.address,
    address2: '',
    country: user.country,
    zipcode: user.zipcode,
    state: user.state,
    city: user.city,
    mobile_number: user.mobileNumber,
  };
}

// A small client for the site's account API. Like a page object, but for the API:
// it knows HOW to call each endpoint. It does not decide what result is "right"; the caller does.
export class AccountApi {
  constructor(private readonly request: APIRequestContext) {}

  async createAccount(user: TestUser): Promise<ApiResult> {
    const response = await this.request.post('/api/createAccount', { form: accountForm(user) });
    return readResult(response, 'createAccount');
  }

  // Replaces the account's details with this user's (the email says WHICH account)
  async updateAccount(user: TestUser): Promise<ApiResult> {
    const response = await this.request.put('/api/updateAccount', { form: accountForm(user) });
    return readResult(response, 'updateAccount');
  }

  async verifyLogin(email: string, password: string): Promise<ApiResult> {
    const response = await this.request.post('/api/verifyLogin', { form: { email, password } });
    return readResult(response, 'verifyLogin');
  }

  // `user` is only there when the account exists (responseCode 200)
  async getUserDetailByEmail(email: string): Promise<ApiResult & { user?: ApiUser }> {
    const response = await this.request.get('/api/getUserDetailByEmail', { params: { email } });
    return readResult(response, 'getUserDetailByEmail');
  }

  async deleteAccount(email: string, password: string): Promise<ApiResult> {
    const response = await this.request.delete('/api/deleteAccount', { form: { email, password } });
    return readResult(response, 'deleteAccount');
  }
}
