// The ONE home for payment card test data, built the same way as users.ts.

// What the /payment form needs
export type PaymentCard = {
  nameOnCard: string;
  cardNumber: string;
  cvc: string;
  expiryMonth: string; // 'MM', e.g. '12'
  expiryYear: string;  // 'YYYY', e.g. '2029'
};

// A valid card with sensible defaults. Change only what a test cares about:
//   buildCard()                           -> a normal card
//   buildCard({ nameOnCard: user.name })  -> the card in the user's name
export function buildCard(overrides: Partial<PaymentCard> = {}): PaymentCard {
  return {
    nameOnCard: 'Test User',
    cardNumber: '4111111111111111', // the standard test Visa number: never a real card
    cvc: '123',
    expiryMonth: '12',
    // Always 3 years ahead, so the card never "expires" and breaks the tests one day
    expiryYear: String(new Date().getFullYear() + 3),
    ...overrides,
  };
}
