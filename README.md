# Playwright end-to-end test framework

[![Playwright tests](https://github.com/qa-rafay-sdet/automation_framework_sample_web/actions/workflows/playwright.yml/badge.svg)](https://github.com/qa-rafay-sdet/automation_framework_sample_web/actions/workflows/playwright.yml)

A Playwright and TypeScript test framework for [automationexercise.com](https://automationexercise.com), a public practice shop. It runs 11 tests in Chromium, Firefox and WebKit (33 runs) on every push.

**[View the latest test report](https://qa-rafay-sdet.github.io/automation_framework_sample_web/)**: every test, browser and step from the last run on `main`, with traces for any retried test.

The main test is a full purchase: a registered customer logs in, adds two products to the cart, checks out, pays, and gets an order confirmation. It then checks that the downloaded invoice names the right customer and amount, and that the cart is empty afterwards.

## What is tested

| Area | Test | File |
|---|---|---|
| Purchase (flagship) | Log in, cart, checkout, payment, order placed, invoice, empty cart | `tests/checkout.spec.ts` |
| Checkout | The delivery address and order total belong to the logged-in user | `tests/checkout.spec.ts` |
| Cart | Two products show the right price, quantity and total | `tests/cart.spec.ts` |
| Cart | "View Cart" in the pop-up opens the cart | `tests/cart.spec.ts` |
| Cart | A guest is stopped at checkout and asked to log in | `tests/cart.spec.ts` |
| Account | A new visitor can sign up through the form | `tests/auth.spec.ts` |
| Account | A registered user can log in and log out | `tests/auth.spec.ts` |
| Account | Login fails with the wrong password | `tests/auth.spec.ts` |
| Products | The products page opens from the top menu | `tests/home.spec.ts` |
| Products | Search returns matching products | `tests/home.spec.ts` |
| Products | A product page shows its name, category, price and brand | `tests/home.spec.ts` |

## Project structure

```
pages/          page objects: one class per page, locators and actions, no assertions
fixtures/       custom Playwright fixtures: page objects, a test user, ad blocking, site-down detection
api/            AccountApi: creates and deletes test accounts through the site's API
test-data/      builders for users and payment cards with valid defaults
tests/          the specs, which only describe user behaviour and assert outcomes
.github/        the CI workflow
```

A test asks for what it needs by name and gets it ready to use:

```ts
test('registered user can buy products ...', async ({ loginPage, cartPage, paymentPage, testUser }) => {
  await loginPage.login(testUser.email, testUser.password);
  // ...
});
```

## Design decisions

**Test accounts are created through the API, not the UI.** The `testUser` fixture creates a fresh account before each test and deletes it afterwards, even when the test fails. Every test gets its own user, so tests can run in parallel and never depend on each other. Only the signup test uses the signup form, because that form is what it tests.

**Page objects hold locators and actions, and tests hold the assertions.** A page object says how to use a page. The test decides what the right result is. Locators prefer roles, labels and the site's `data-qa` attributes over CSS classes. Where the site offers nothing better, a comment in the page object explains the choice.

**Test data comes from builders.** `buildUser()` and `buildCard()` return valid data and take overrides, so a test only states what matters to it, for example `buildUser({ country: 'India' })`. Each user gets a unique email. The card expiry year is always three years ahead, so it never runs out.

**Expected values are calculated, not typed in.** The purchase test calculates the order total from its product list. It then checks that total on the checkout page, in the payment URL and in the invoice, and the expected address comes from the test user's own data.

**The practice site sometimes goes down, and the framework says so.** Under load it serves a "heavy load (queue full)" page, and sometimes Cloudflare in front of it returns an error such as 520. The test then fails with an unrelated locator error. An automatic fixture spots both kinds of page. When a test fails because of one, the report shows a clear second error naming the cause and the URL, and a retry usually passes. A second automatic fixture blocks Google ad servers, whose full-screen ads used to intercept clicks.

**Waits are on visible results, never on fixed sleeps.** After logging in, a test waits for "Logged in as ..." before it moves on. That fixed a WebKit-only race where the next navigation cut off the login. `addToCart()` waits for the site's response and fails with a readable message if the site rejects it.

## Running the tests

You need Node.js 20.12 or newer.

```bash
npm ci
npx playwright install --with-deps

npm test                                # all tests, all three browsers
npm run test:chromium                   # Chromium only (faster)
npm test -- tests/checkout.spec.ts      # one file
npm run test:ui                         # UI mode: watch each step with before/after snapshots
npm run report                          # open the last HTML report

npm run check                           # type check and lint, the same checks CI runs first
```

The tests run against `https://automationexercise.com` by default. To point them somewhere else, copy `.env.example` to `.env` and set `BASE_URL`, or set it for one run:

```bash
BASE_URL=https://staging.example.com npm test
```

## Continuous integration

GitHub Actions runs on every push and pull request to `main`. It starts with the fast checks: a strict TypeScript type check and ESLint, including rules that catch a missing `await` and a forgotten `test.only`. If either fails, the run stops before any browser starts. Then it runs the full suite. On CI, a failed test is retried twice and a trace is recorded on the first retry, so a failure can be replayed step by step.

After every push to `main`, the HTML report is published to [GitHub Pages](https://qa-rafay-sdet.github.io/automation_framework_sample_web/), even when tests fail, so failures are visible too. The publish runs in its own job, which is the only one allowed to write to Pages. Pull requests never replace the public report; their report is kept as a build artifact for 30 days.

## Roadmap

- API test suite for the site's public API, covering positive and negative cases
- `@smoke` tags and a fast smoke job
