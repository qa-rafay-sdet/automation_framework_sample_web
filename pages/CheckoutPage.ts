import { type Page, type Locator } from '@playwright/test';

// The /checkout page: the delivery address, the "Review Your Order" table, a comment box and "Place Order".
// Only the address box has a data-qa ("checkout-info"), so the address lines use the site's own classes,
// which are named after the signup fields (address_city, address_phone, ...).
export class CheckoutPage {
  readonly page: Page;
  readonly deliveryAddress: Locator;
  readonly deliveryName: Locator;
  readonly deliveryCityStatePostcode: Locator;
  readonly deliveryCountry: Locator;
  readonly deliveryPhone: Locator;
  readonly orderRows: Locator;
  readonly totalAmount: Locator;
  readonly commentInput: Locator;
  readonly placeOrderButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.deliveryAddress = page.locator('#address_delivery');
    this.deliveryName = this.deliveryAddress.locator('.address_firstname');
    this.deliveryCityStatePostcode = this.deliveryAddress.locator('.address_city');
    this.deliveryCountry = this.deliveryAddress.locator('.address_country_name');
    this.deliveryPhone = this.deliveryAddress.locator('.address_phone');
    // Product rows have an id like "product-1"; the last row ("Total Amount") doesn't, so it's left out
    this.orderRows = page.locator('#cart_info tbody tr[id^="product-"]');
    this.totalAmount = page
      .locator('#cart_info tbody tr')
      .filter({ hasText: 'Total Amount' })
      .locator('.cart_total_price');
    this.commentInput = page.locator('textarea[name="message"]'); // its label isn't linked to it, so no getByLabel
    this.placeOrderButton = page.getByRole('link', { name: 'Place Order' });
  }

  async goto() {
    await this.page.goto('/checkout');
  }

  // One product row in "Review Your Order", found by name (same idea as CartPage.row)
  orderRow(name: string): Locator {
    return this.orderRows.filter({ has: this.page.getByRole('heading', { name, exact: true }) });
  }

  // The comment is optional: a real user can place an order without one
  async placeOrder(comment?: string) {
    if (comment) {
      await this.commentInput.fill(comment);
    }
    await this.placeOrderButton.click();
  }
}
