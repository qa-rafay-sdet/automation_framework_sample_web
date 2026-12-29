import { type APIResponse } from '@playwright/test';

// Every answer from this site's API has a responseCode. NOTE: the HTTP status is 200 even for errors
// (e.g. 404 "User not found!"); the REAL result is responseCode inside the JSON body.
export type ApiResult = {
  responseCode: number;
  message?: string; // error answers and simple success answers ("User created!") have one; lists don't
};

// Read the JSON body. When the site is overloaded it sends an HTML "heavy load" page instead,
// so we fail with a message that says THAT, instead of a confusing "not valid JSON" error.
// T = the shape of this endpoint's answer, e.g. ApiResult & { products: Product[] }
export async function readResult<T extends ApiResult = ApiResult>(response: APIResponse, endpoint: string): Promise<T> {
  const body = await response.text();
  try {
    return JSON.parse(body) as T;
  } catch {
    throw new Error(
      `${endpoint} API did not return JSON (HTTP ${response.status()}). ` +
        `The site may be overloaded ("heavy load" page), or the URL is wrong. ` +
        `Response starts with: ${body.slice(0, 120)}`,
    );
  }
}
