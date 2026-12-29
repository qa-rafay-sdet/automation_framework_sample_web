// API tests: no browser. They import from fixtures/api, which has no page or browser fixtures.
import { test, expect } from '../../fixtures/api';
import { readResult } from '../../api/apiResult';

// REMEMBER: this API answers HTTP 200 even for errors. Every check is on responseCode in the body.

test('GET productsList returns the full catalogue in the right shape', async ({ productsApi }) => {
  const result = await productsApi.getProducts();

  expect(result.responseCode).toBe(200);
  expect(result.products?.length).toBeGreaterThan(0);

  // EVERY product, not just the first: one broken entry would break the shop page that shows it
  for (const product of result.products ?? []) {
    expect(product).toEqual({
      id: expect.any(Number),
      name: expect.any(String),
      price: expect.stringMatching(/^Rs\. \d+$/),
      brand: expect.any(String),
      category: {
        usertype: { usertype: expect.stringMatching(/^(Women|Men|Kids)$/) },
        category: expect.any(String),
      },
    });
  }

  // The API and the shop page must agree: the UI test sees Blue Top at Rs. 500 by Polo too
  expect(result.products).toContainEqual(
    expect.objectContaining({ name: 'Blue Top', price: 'Rs. 500', brand: 'Polo' }),
  );
});

test('every product brand is in the brands list', async ({ productsApi }) => {
  const [products, brands] = await Promise.all([productsApi.getProducts(), productsApi.getBrands()]);
  expect(brands.responseCode).toBe(200);

  // Two endpoints, one truth: a product whose brand isn't listed would be missing from the brand filter
  const knownBrands = new Set(brands.brands?.map((b) => b.brand));
  const unknown = (products.products ?? []).filter((p) => !knownBrands.has(p.brand)).map((p) => p.name);
  expect(unknown, 'products whose brand is not in brandsList').toEqual([]);
});

test('search returns only products that match, and an empty list for no match', async ({ productsApi }) => {
  const found = await productsApi.searchProducts('top');
  expect(found.responseCode).toBe(200);
  expect(found.products?.length).toBeGreaterThan(0);
  for (const product of found.products ?? []) {
    // a match can be in the name ("Blue Top") or the category ("Tops")
    expect(`${product.name} ${product.category.category}`.toLowerCase()).toContain('top');
  }

  // "nothing found" is a normal answer: 200 with an empty list, not an error
  const none = await productsApi.searchProducts('zzqqxx-no-such-product');
  expect(none.responseCode).toBe(200);
  expect(none.products).toEqual([]);
});

// NEGATIVE tests call the endpoint the WRONG way on purpose, so they use Playwright's `request`
// directly: the ProductsApi client only knows the correct way to call it.
test('search without the search_product parameter is rejected with 400', async ({ request }) => {
  const result = await readResult(await request.post('/api/searchProduct'), 'searchProduct');

  expect(result).toEqual({
    responseCode: 400,
    message: 'Bad request, search_product parameter is missing in POST request.',
  });
});

test('productsList rejects POST with 405 method not supported', async ({ request }) => {
  const result = await readResult(await request.post('/api/productsList'), 'productsList');

  expect(result).toEqual({ responseCode: 405, message: 'This request method is not supported.' });
});
