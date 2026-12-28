import { type APIRequestContext, type APIResponse } from '@playwright/test';
import { type AccountDetails } from '../pages/SignupPage';

// Everything needed to create a user: the signup form's details, plus name and email.
export type TestUser = AccountDetails & {
  name: string;
  email: string;
};

// What this site's API sends back. NOTE: the HTTP status is 200 even for errors;
// the real result is responseCode inside the JSON body.
export type ApiResult = {
  responseCode: number;
  message: string;
};

// The UI form uses month names ('May'), but the API wants month numbers ('5')
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// A small client for the site's account API. Like a page object, but for the API:
// it knows HOW to call each endpoint. It does not decide what result is "right"; the caller does.
export class AccountApi {
  constructor(private readonly request: APIRequestContext) {}

  async createAccount(user: TestUser): Promise<ApiResult> {
    const response = await this.request.post('/api/createAccount', {
      form: {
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
      },
    });
    return readResult(response, 'createAccount');
  }

  async deleteAccount(email: string, password: string): Promise<ApiResult> {
    const response = await this.request.delete('/api/deleteAccount', {
      form: { email, password },
    });
    return readResult(response, 'deleteAccount');
  }
}

// Read the JSON body. When the site is overloaded it sends an HTML "heavy load" page instead,
// so we fail with a message that says THAT, instead of a confusing "not valid JSON" error.
async function readResult(response: APIResponse, endpoint: string): Promise<ApiResult> {
  const body = await response.text();
  try {
    return JSON.parse(body) as ApiResult;
  } catch {
    throw new Error(
      `${endpoint} API did not return JSON (HTTP ${response.status()}). ` +
        `The site may be overloaded ("heavy load" page), or the URL is wrong. ` +
        `Response starts with: ${body.slice(0, 120)}`,
    );
  }
}
