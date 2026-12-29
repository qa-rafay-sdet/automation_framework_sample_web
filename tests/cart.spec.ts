import { test, expect } from '../fixtures';

test('visitor can add products to the cart', async ({ page, productsPage, cartPage }) => {
  // STEP 1: add two products from the products page (each test starts with an empty cart: a fresh browser)
  await productsPage.goto();
  await productsPage.addProductsToCart(['Blue Top', 'Men Tshirt']);

  // STEP 2: open the cart
  await cartPage.goto();
  await expect(page).toHaveURL(/\/view_cart/);

  // STEP 3: prove the cart holds exactly those two, each with the right price, quantity and total
  await expect(cartPage.rows).toHaveCount(2);

  await expect(cartPage.price('Blue Top')).toHaveText('Rs. 500');
  await expect(cartPage.quantity('Blue Top')).toHaveText('1');
  await expect(cartPage.total('Blue Top')).toHaveText('Rs. 500');

  await expect(cartPage.price('Men Tshirt')).toHaveText('Rs. 400');
  await expect(cartPage.quantity('Men Tshirt')).toHaveText('1');
  await expect(cartPage.total('Men Tshirt')).toHaveText('Rs. 400');
});

test('"View Cart" in the pop-up opens the cart', async ({ page, productsPage, cartPage }) => {
  // STEP 1: add one product, then use the pop-up's own link (the path a real user takes)
  await productsPage.goto();
  await productsPage.addToCart('Blue Top');
  await productsPage.viewCartLink.click();

  // STEP 2: prove we're in the cart and the product is there
  await expect(page).toHaveURL(/\/view_cart/);
  await expect(cartPage.row('Blue Top')).toBeVisible();
});

test('guest must log in before checking out', async ({ page, productsPage, cartPage }) => {
  // STEP 1: a guest (nobody logged in) puts something in the cart and tries to check out
  await productsPage.goto();
  await productsPage.addToCart('Blue Top');
  await productsPage.viewCartLink.click();
  await cartPage.proceedToCheckout();

  // STEP 2: prove the site stops them with a "Register / Login" pop-up, and does NOT open checkout
  await expect(cartPage.loginRequiredModal).toBeVisible();
  await expect(cartPage.loginRequiredModal).toContainText('Register / Login account to proceed on checkout.');
  await expect(page).toHaveURL(/\/view_cart/);
});
