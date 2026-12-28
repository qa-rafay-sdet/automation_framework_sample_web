import { type Page, type Locator } from '@playwright/test';

// The /product_details/<id> page. This page has no data-qa attributes,
// so every locator looks only inside the .product-information box.
export class ProductDetailsPage {
  readonly page: Page;
  readonly info: Locator;
  readonly productName: Locator;
  readonly category: Locator;
  readonly price: Locator;
  readonly availability: Locator;
  readonly condition: Locator;
  readonly brand: Locator;

  constructor(page: Page) {
    this.page = page;
    this.info = page.locator('.product-information');
    this.productName = this.info.getByRole('heading');
    this.category = this.info.getByText(/^Category:/);
    this.price = this.info.getByText(/^Rs\./);
    this.availability = this.info.locator('p', { hasText: 'Availability:' });
    this.condition = this.info.locator('p', { hasText: 'Condition:' });
    this.brand = this.info.locator('p', { hasText: 'Brand:' });
  }
}
