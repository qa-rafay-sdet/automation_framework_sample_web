import { test, expect } from '../fixtures';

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
