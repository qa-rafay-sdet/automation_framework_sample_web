import { type Page, type Locator } from '@playwright/test';

// The /products page: the full product list and the search box.
export class ProductsPage {
  readonly page: Page;
  readonly allProductsHeading: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly searchedProductsHeading: Locator;
  readonly productCards: Locator;

  constructor(page: Page) {
    this.page = page;
    this.allProductsHeading = page.getByRole('heading', { name: 'All Products' });
    this.searchInput = page.getByPlaceholder('Search Product');
    this.searchButton = page.locator('#submit_search'); // icon-only button: no text to find it by
    this.searchedProductsHeading = page.getByRole('heading', { name: 'Searched Products' });
    this.productCards = page.locator('.productinfo');
  }

  async goto() {
    await this.page.goto('/products');
  }

  async search(term: string) {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  // Returns a locator for one product card by its exact name, e.g. 'Blue Top'
  productNamed(name: string): Locator {
    return this.productCards.getByText(name, { exact: true });
  }

  // The WHOLE card box for one product (picture, name, price AND the "View Product" link).
  // .productinfo is too small here: the link sits outside it, in the outer wrapper.
  productCard(name: string): Locator {
    return this.page
      .locator('.product-image-wrapper')
      .filter({ has: this.page.getByText(name, { exact: true }) });
  }

  // There are 34 "View Product" links with the same text, so we click the one INSIDE this product's card
  async openProduct(name: string) {
    await this.productCard(name).getByRole('link', { name: 'View Product' }).click();
  }
}
