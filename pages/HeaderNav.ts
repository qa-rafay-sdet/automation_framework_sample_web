import { type Page, type Locator } from '@playwright/test';

// The top menu bar. It is the same on every page of the site,
// so any test can use it, whatever page it is on.
export class HeaderNav {
  readonly page: Page;
  readonly productsLink: Locator;
  readonly logoutLink: Locator;
  readonly deleteAccountLink: Locator;
  readonly loggedInText: Locator;

  constructor(page: Page) {
    this.page = page;
    this.productsLink = page.getByRole('link', { name: 'Products' });
    this.logoutLink = page.getByRole('link', { name: 'Logout' });
    this.deleteAccountLink = page.getByRole('link', { name: 'Delete Account' });
    this.loggedInText = page.getByText('Logged in as');
  }

  // A method that RETURNS a locator, because the text depends on which user is logged in
  loggedInAs(name: string): Locator {
    return this.page.getByText(`Logged in as ${name}`);
  }

  async goToProducts() {
    await this.productsLink.click();
  }

  async logout() {
    await this.logoutLink.click();
  }

  async deleteAccount() {
    await this.deleteAccountLink.click();
  }
}
