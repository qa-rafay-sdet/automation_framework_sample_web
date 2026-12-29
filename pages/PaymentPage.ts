import { type Page, type Locator, type Download } from '@playwright/test';
import { type PaymentCard } from '../test-data/cards';

// The /payment form, and the "ORDER PLACED!" screen that paying leads to.
// Every input here has a data-qa, and that's the ONLY reliable hook: the <label>s aren't
// linked to their inputs (no for=), so getByLabel('Card Number') finds nothing.
export class PaymentPage {
  readonly page: Page;
  readonly nameOnCardInput: Locator;
  readonly cardNumberInput: Locator;
  readonly cvcInput: Locator;
  readonly expiryMonthInput: Locator;
  readonly expiryYearInput: Locator;
  readonly payButton: Locator;
  // The result screen (/payment_done/<total>)
  readonly orderPlacedHeading: Locator;
  readonly orderConfirmedMessage: Locator;
  readonly downloadInvoiceLink: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.nameOnCardInput = page.getByTestId('name-on-card');
    this.cardNumberInput = page.getByTestId('card-number');
    this.cvcInput = page.getByTestId('cvc');
    this.expiryMonthInput = page.getByTestId('expiry-month');
    this.expiryYearInput = page.getByTestId('expiry-year');
    this.payButton = page.getByTestId('pay-button');
    this.orderPlacedHeading = page.getByTestId('order-placed');
    this.orderConfirmedMessage = page.getByText('Congratulations! Your order has been confirmed!');
    this.downloadInvoiceLink = page.getByRole('link', { name: 'Download Invoice' });
    this.continueButton = page.getByTestId('continue-button');
  }

  // Fill the card form and submit it ("Pay and Confirm Order")
  async pay(card: PaymentCard) {
    await this.nameOnCardInput.fill(card.nameOnCard);
    await this.cardNumberInput.fill(card.cardNumber);
    await this.cvcInput.fill(card.cvc);
    await this.expiryMonthInput.fill(card.expiryMonth);
    await this.expiryYearInput.fill(card.expiryYear);
    await this.payButton.click();
  }

  // Click "Download Invoice" and hand back the downloaded file.
  // Start waiting for the download BEFORE the click, or a fast download could be missed.
  async downloadInvoice(): Promise<Download> {
    const downloadPromise = this.page.waitForEvent('download');
    await this.downloadInvoiceLink.click();
    return await downloadPromise;
  }
}
