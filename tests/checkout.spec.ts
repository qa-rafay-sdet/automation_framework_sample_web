import { test, expect } from '../fixtures';
import { readFileSync } from 'node:fs';
import { buildCard } from '../test-data/cards';

// The order for the flagship test. Prices are what the site lists; the expected total is
// CALCULATED from them, so adding a product here updates every check below automatically.
const ORDER = [
  { name: 'Blue Top', price: 500 },
  { name: 'Men Tshirt', price: 400 },
];
const ORDER_TOTAL = ORDER.reduce((sum, product) => sum + product.price, 0); // 900

// testUser = a real account, created through the API before the test and deleted after it.
// Checkout needs a logged-in user: a guest only gets a "Register / Login" pop-up (see cart.spec.ts).
test('checkout shows the delivery address and order total for the logged-in user', async ({
  page,
  loginPage,
  productsPage,
  cartPage,
  checkoutPage,
  headerNav,
  testUser,
}) => {
  // STEP 1: log in, and WAIT until the site shows we're logged in. Going straight to the next page
  // can cut the login off before the session cookie is set (it happened in WebKit): we'd then be a guest.
  await loginPage.goto();
  await loginPage.login(testUser.email, testUser.password);
  await expect(headerNav.loggedInAs(testUser.name)).toBeVisible();

  // STEP 2: add two products, and go from the cart to checkout
  await productsPage.goto();
  await productsPage.addProductsToCart(['Blue Top', 'Men Tshirt']);
  await cartPage.goto();
  await cartPage.proceedToCheckout();
  await expect(page).toHaveURL(/\/checkout/);

  // STEP 3: prove the delivery address is THIS user's, built from the data the account was created with
  await expect(checkoutPage.deliveryName).toHaveText(`${testUser.title}. ${testUser.firstName} ${testUser.lastName}`);
  await expect(checkoutPage.deliveryAddress).toContainText(testUser.address);
  await expect(checkoutPage.deliveryCityStatePostcode).toHaveText(
    `${testUser.city} ${testUser.state} ${testUser.zipcode}`,
  );
  await expect(checkoutPage.deliveryCountry).toHaveText(testUser.country);
  await expect(checkoutPage.deliveryPhone).toHaveText(testUser.mobileNumber);

  // STEP 4: prove the order lists both products, and the total is their sum (500 + 400)
  await expect(checkoutPage.orderRows).toHaveCount(2);
  await expect(checkoutPage.orderRow('Blue Top')).toBeVisible();
  await expect(checkoutPage.orderRow('Men Tshirt')).toBeVisible();
  await expect(checkoutPage.totalAmount).toHaveText('Rs. 900');
});

// THE FLAGSHIP TEST: a registered customer buys two products, from the products page to the invoice.
// test.step() groups the actions, so the HTML report and UI mode show 5 named stages, not 40 loose lines.
test('registered user can buy products: cart, checkout, payment and order confirmed', async ({
  page,
  loginPage,
  headerNav,
  productsPage,
  cartPage,
  checkoutPage,
  paymentPage,
  testUser,
}) => {
  const card = buildCard({ nameOnCard: `${testUser.firstName} ${testUser.lastName}` });

  await test.step('log in', async () => {
    await loginPage.goto();
    await loginPage.login(testUser.email, testUser.password);
    // wait for proof of login: going on too early can leave us a guest (the WebKit race in section 20)
    await expect(headerNav.loggedInAs(testUser.name)).toBeVisible();
  });

  await test.step('add products to the cart', async () => {
    await productsPage.goto();
    await productsPage.addProductsToCart(ORDER.map((product) => product.name));

    await cartPage.goto();
    await expect(cartPage.rows).toHaveCount(ORDER.length);
    for (const product of ORDER) {
      await expect(cartPage.price(product.name)).toHaveText(`Rs. ${product.price}`);
      await expect(cartPage.quantity(product.name)).toHaveText('1');
    }
  });

  await test.step('check out: right address, right products, right total', async () => {
    await cartPage.proceedToCheckout();
    await expect(page).toHaveURL(/\/checkout/);

    // the order goes to THIS user: the address is built from the data the account was created with
    await expect(checkoutPage.deliveryName).toHaveText(`${testUser.title}. ${testUser.firstName} ${testUser.lastName}`);
    await expect(checkoutPage.deliveryAddress).toContainText(testUser.address);
    await expect(checkoutPage.deliveryCityStatePostcode).toHaveText(`${testUser.city} ${testUser.state} ${testUser.zipcode}`);
    await expect(checkoutPage.deliveryCountry).toHaveText(testUser.country);

    await expect(checkoutPage.orderRows).toHaveCount(ORDER.length);
    await expect(checkoutPage.totalAmount).toHaveText(`Rs. ${ORDER_TOTAL}`);

    await checkoutPage.placeOrder('Please ring the bell. (Automated test order.)');
    await expect(page).toHaveURL(/\/payment$/);
  });

  await test.step('pay and see the order confirmed', async () => {
    await paymentPage.pay(card);

    await expect(paymentPage.orderPlacedHeading).toHaveText('Order Placed!', { ignoreCase: true });
    await expect(paymentPage.orderConfirmedMessage).toBeVisible();
    // the site puts the amount it charged in the URL: it must match the order total
    await expect(page).toHaveURL(new RegExp(`/payment_done/${ORDER_TOTAL}$`));
  });

  await test.step('invoice and cart are right after the order', async () => {
    // the invoice is a real file: prove it names this customer and the same total
    const invoice = await paymentPage.downloadInvoice();
    expect(invoice.suggestedFilename()).toBe('invoice.txt');
    const invoiceText = readFileSync(await invoice.path(), 'utf8');
    expect(invoiceText).toContain(`Hi ${testUser.firstName} ${testUser.lastName}`);
    expect(invoiceText).toContain(`Your total purchase amount is ${ORDER_TOTAL}`);

    // a finished order empties the cart
    await cartPage.goto();
    await expect(cartPage.emptyCartMessage).toBeVisible();
    await expect(cartPage.rows).toHaveCount(0);
  });
});
