import { type Page, type Locator } from '@playwright/test';

// The /products page: the full product list and the search box.
export class ProductsPage {
  readonly page: Page;
  readonly allProductsHeading: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly searchedProductsHeading: Locator;
  readonly productCards: Locator;
  // The "Added!" pop-up that appears after "Add to cart"
  readonly addedModal: Locator;
  readonly viewCartLink: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.allProductsHeading = page.getByRole('heading', { name: 'All Products' });
    this.searchInput = page.getByPlaceholder('Search Product');
    this.searchButton = page.locator('#submit_search'); // icon-only button: no text to find it by
    this.searchedProductsHeading = page.getByRole('heading', { name: 'Searched Products' });
    this.productCards = page.locator('.productinfo');
    this.addedModal = page.locator('#cartModal');
    this.viewCartLink = this.addedModal.getByRole('link', { name: 'View Cart' }); // a link, not a button
    this.continueShoppingButton = this.addedModal.getByRole('button', { name: 'Continue Shopping' });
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

  // Each card has TWO "Add to cart" links (the normal one, and a copy in the hover overlay),
  // so we click the one inside .productinfo. It's an <a> with no href, so it has no "link" role: we find it by text.
  // The click sends a background request to /add_to_cart/<id>, and the pop-up only shows if it succeeds.
  // We wait for that request's answer: when the site is overloaded, the error then says so,
  // instead of a vague 30-second "pop-up is hidden" timeout.
  async addToCart(name: string) {
    const responsePromise = this.page.waitForResponse((r) => r.url().includes('/add_to_cart/')); // start listening BEFORE the click
    await this.productCard(name).locator('.productinfo').getByText('Add to cart').click();

    const response = await responsePromise;
    const body = await response.text();
    if (!response.ok() || !body.includes('Added To Cart')) {
      throw new Error(`Could not add "${name}" to the cart: HTTP ${response.status()}, body starts "${body.slice(0, 80)}"`);
    }

    // Wait for the "Added!" pop-up, so the next step never races it
    await this.addedModal.waitFor({ state: 'visible' });
  }

  // Add several products in a row: "Continue Shopping" closes the pop-up between them
  async addProductsToCart(names: string[]) {
    for (const name of names) {
      await this.addToCart(name);
      await this.continueShoppingButton.click();
      await this.addedModal.waitFor({ state: 'hidden' });
    }
  }
}
