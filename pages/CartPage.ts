import { type Page, type Locator } from '@playwright/test';

// The /view_cart page: the table of products in the cart, and "Proceed To Checkout".
// This page has no data-qa attributes, so locators use the table's own classes.
export class CartPage {
  readonly page: Page;
  readonly rows: Locator;
  readonly proceedToCheckoutButton: Locator;
  // The pop-up a GUEST gets instead of the checkout page
  readonly loginRequiredModal: Locator;
  readonly emptyCartMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.rows = page.locator('#cart_info_table tbody tr');
    this.proceedToCheckoutButton = page.getByText('Proceed To Checkout'); // an <a> styled as a button, no href
    this.loginRequiredModal = page.locator('#checkoutModal');
    this.emptyCartMessage = page.getByText('Cart is empty!');
  }

  async goto() {
    await this.page.goto('/view_cart');
  }

  // One cart row, found by the product NAME the user sees (not by #product-1, which would tie tests to database ids)
  row(name: string): Locator {
    return this.rows.filter({ has: this.page.getByRole('heading', { name, exact: true }) });
  }

  // The cells of one row. Methods that return locators, so the TEST decides what to assert.
  price(name: string): Locator {
    return this.row(name).locator('.cart_price');
  }

  quantity(name: string): Locator {
    return this.row(name).locator('.cart_quantity');
  }

  total(name: string): Locator {
    return this.row(name).locator('.cart_total');
  }

  async proceedToCheckout() {
    await this.proceedToCheckoutButton.click();
  }
}
