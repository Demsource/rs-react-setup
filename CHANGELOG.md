# Decision log — Mini-shop (Task 3)

## 2026-12-28 — Plan and product source

- **Did:** Sketched two views (Products `/`, Cart `/cart`), the components with the data each needs, and the loading, error/retry and empty-cart states. No code yet.
- **Options considered:** FakeStore API vs local `products.json`. Criteria: loading and error handling, reliability, testability. Reading: `docs/TASK.md`.
- **Decision & justification:** FakeStore API. "It's a well-known, trusted API for practice projects, and it lets me show that I can work with a realistic data flow: async requests, loading, errors and typed responses." The API can be slow or down, so the app handles failure, and automated tests use fake responses.
- **Concepts explained:** None this step.
- **TODO:** Choose the state library and log the router choice. Decide where cart item details come from after a reload.

## 2026-12-28 — State library and router

- **Did:** Chose the state library and router. Nothing installed yet.
- **Options considered:** Redux Toolkit vs Zustand (setup, selective subscriptions, immutability, tooling, testing, Task 4 pairing). React Router vs TanStack Router vs none (what "persists across navigation" requires, setup cost, familiarity). Reading: `docs/state-management.md`, `docs/router.md`.
- **Decision & justification:** Redux Toolkit: "I want clear conventions and built-in Immer, and I accept more setup." React Router: "I used it in the previous task, so I can set up two simple routes quickly, and I don't need TanStack Router's stronger type-safe params and search handling here."
- **Concepts explained:** None this step.
- **TODO:** Install and configure both. Decide the store shape and unit testing strategy.

## 2026-12-28 — Store setup, store shape and unit testing

- **Did:** Installed Redux Toolkit, React Redux and React Router. Added an empty typed store, typed hooks, two placeholder pages in a shared layout, and two routing tests.
- **Options considered:** Products in the store vs component state; stored vs derived values; testing the store directly vs through components; Vitest mocks vs MSW; shared store vs a new one per test. Reading: `docs/TASK.md`, Redux Essentials, Redux "Writing Tests".
- **Decision & justification:**
  - Products slice (`items`, `status`, `error`): "the list survives going to `/cart` and back without refetching." Trade-off: more code than component state.
  - Cart slice, only `items` (`id`, `title`, `price`, `quantity`): "so cart changes don't touch product data." `/cart` works after a reload without refetching, but a saved price can go stale. Quantity 0 removes the item.
  - Item count, line total and cart total are calculated in selectors, "so they can never disagree with the items."
  - Flyout open state: `useState` in `Header`, because nothing outside needs it.
  - Tests: store logic directly, user behavior through components. Mock `fetch` with Vitest, because there is "one GET request". Trade-off: a wrong URL goes unnoticed unless a test checks it. `makeStore()` in each test, "so no state leaks between tests."
- **Concepts explained:** Immer drafts vs real mutation; deriving `RootState` from the store.
- **TODO:** Build the cart slice, then the products slice. Coverage is 62.5% until store tests exist.

## 2026-12-28 — Cart slice

- **Did:** Added the cart slice (add, remove, set quantity), selectors for items, item count, line total and cart total, `makeStore()`, and store tests. Statement coverage is 95.34%.
- **Options considered:** How to handle duplicates, invalid quantities, unknown ids and decimal totals; what to derive the store types from.
- **Decision & justification:** A duplicate raises the quantity by 1, "with no second row." A quantity of 0 or less removes the item. Unknown ids and non-whole quantities are ignored. Totals are added in whole cents, "so 0.1 + 0.2 gives exactly 0.3"; the UI formats the decimals. Types come from `AppStore`, the return type of `makeStore`.
- **Concepts explained:** How `useSelector` compares results, and when to use `createSelector`.
- **TODO:** Check whether removing an unknown id creates a new `items` array. Build the products slice.

## 2026-12-28 — Fetching products

- **Did:** Planned the products fetch. Also fixed `removeItem` so an unknown id keeps the same `items` array (closes the cart TODO).
- **Options considered:** `createAsyncThunk` vs a hand-written thunk (RTK Query is left for Task 4). Criteria: amount of code, how `status` and `error` update, testing failure and retry. Reading: Redux Essentials, part 5.
- **Decision & justification:** `createAsyncThunk`, "because it dispatches pending, fulfilled and rejected for me, so I only write how each one updates status and error." A failed `response.ok` check throws, so 404 and 500 are rejected like a network failure. `condition` allows a fetch only when the status is idle or failed. Returning to `/` after a failure retries automatically, which I find helpful.
- **Concepts explained:** `filter` always returns a new array; `toBe` checks the reference, `toEqual` checks the contents.
- **TODO:** Build and test the products slice.

## 2026-12-28 — Products slice

- **Did:** Added the products slice: typed state, `fetchProducts`, selectors and tests for success, a 500, a network failure, wrongly shaped data, retry and skipped requests. 28 tests pass, statement coverage is 97.36%.
- **Options considered:** How to keep the `any` from `response.json()` contained; when to clear an old error.
- **Decision & justification:** The response is typed as `unknown`, "so TypeScript won't let me use it until `isProductList` has checked it." Wrongly shaped data counts as a failed request. The old error is cleared in `pending`, "so the user sees the loading message instead of a stale error."
- **Concepts explained:** When `condition` returns false, no actions are dispatched by default, so `status` stays the same.
- **TODO:** Build the products UI. `ErrorMessage` should show friendlier text than the technical error.

## 2026-12-28 — Products page

- **Did:** Built the products page (loading, error with "Try again", product list, "Add to cart"), `formatPrice`, shared test helpers and page tests. 31 tests pass, statement coverage is 100%.
- **Options considered:** How to tell identical "Add to cart" buttons apart; what error text to show.
- **Decision & justification:** Each button's accessible name includes the product, so "screen readers and tests can both tell them apart." The page shows a friendly message instead of the technical error. I predicted that "Add to cart" would re-render nothing, because no component on screen reads the cart yet, and it did.
- **Concepts explained:** None this step.
- **TODO:** Test the automatic retry on returning to `/`. Build the cart page. Add styling.

## 2026-12-28 — Cart page plan

- **Did:** Planned the cart page. Added a test for the automatic retry on returning to `/` (closes that TODO). 32 tests pass.
- **Options considered:** − / + buttons vs a number input vs both. Criteria: large amounts, a briefly empty field, keyboard and screen reader use, testing.
- **Decision & justification:** − / + buttons, "because shop quantities are usually small, and every click gives a valid whole number, so there's no empty or half-typed value to handle." Known limitation: focus drops to `<body>` when "Try again" disappears. I left it because I read `TASK.md` as ruling out `focus()`.
- **Concepts explained:** By default, React re-renders children along with their parent, even when their props are the same.
- **TODO:** Build the cart page. Check the re-render prediction in the Profiler, then decide whether the unchanged `CartItem` re-rendering is acceptable.

## 2026-12-28 — Cart page

- **Did:** Built `CartPage` and `CartItem` (quantity buttons, remove, line and cart totals, empty-cart message) with 5 tests. The render helper now accepts a store. 37 tests pass, statement coverage is 100%.
- **Options considered:** − at quantity 1: remove the item or disable the button. The unchanged `CartItem` re-rendering: leave it, use `memo`, or pass only an `id`.
- **Decision & justification:** − is disabled at 1, "because people expect − to lower a number, not delete the item." I left the extra re-render, "because a cart row is small and cheap to render, and it's part of the cart, not the 'unrelated UI' Feature 3 talks about." I'd choose `memo` if carts became long or slow.
- **Concepts explained:** None this step. My re-render prediction was right: only `CartPage` and both `CartItem`s re-rendered.
- **TODO:** Build the cart summary. Add styling.

## 2026-12-28 — Cart summary

- **Did:** Added `CartCount`, `CartFlyout` and a toggle button in a sticky header, with tests for count, total, keyboard use and navigation. 41 tests pass, statement coverage is 100%.
- **Options considered:** Reading the count in `Header` vs a small component; keeping the flyout open vs closing it on page change.
- **Decision & justification:** `CartCount` reads the count, "so 'Add to cart' re-renders only that number, not the whole header and its links." The flyout stays open on page change, "because Feature 4 says the summary 'persists across navigation'." It sits inside the header, so it pushes the page down instead of covering it.
- **Concepts explained:** None this step. My prediction was right: with the flyout closed, only `CartCount` re-rendered.
- **TODO:** Save the cart to `localStorage`. Add styling with the theme.

## 2026-12-28 — Cart persistence plan

- **Did:** Planned how the cart is saved to and loaded from `localStorage`. No code yet.
- **Options considered:** Middleware (`createListenerMiddleware` or `redux-persist`) vs `store.subscribe` vs a custom hook. Criteria: added code, when it runs, dependence on a mounted component, testing. Reading: Redux Toolkit and Redux docs.
- **Decision & justification:** `store.subscribe`, "because it's a few lines, needs no extra package, and saves every cart change no matter which component is on screen." The saved cart is passed in as `preloadedState`, so the first render already shows it. Data that is broken or has the wrong shape gives an empty cart. If saving fails, the shop still works. `makeStore()` never touches storage, so tests stay clean by default.
- **Concepts explained:** None this step.
- **TODO:** Build and test it. Known limit: with two tabs open, the last one to change the cart overwrites the other's saved version.

## 2026-12-28 — Cart persistence

- **Did:** Added `cartStorage.ts` with `makePersistedStore()`, and tests for reload, broken JSON, wrong shapes and storage that throws. Checked a reload of `/cart` in the browser. 56 tests pass, statement coverage is 100%.
- **Options considered:** How to save only on cart changes; where to derive `RootState`; how strict to be with saved data.
- **Decision & justification:** Compare the `items` array with the last saved one using `===`; a product fetch "leaves that array alone, so nothing is saved." `RootState` comes from `rootReducer`, so `makeStore` can use it for its parameter. Valid quantities are whole numbers from 1 up, and one invalid item means the whole saved cart is ignored.
- **Concepts explained:** Avoiding a circular type by deriving `RootState` from `combineReducers`.
- **TODO:** Build the theme and styling.

## 2026-12-28 — Theme plan and Context vs store

- **Did:** Planned the theme and wrote the Context vs store rationale, which is also in `README.md`. No code yet.
- **Options considered:** Context vs store, by how often a value changes, who reads it and what re-renders. Starting theme: always light, system preference or last choice. Reading: `docs/context-api.md`.
- **Decision & justification:**
  - Theme in Context: "it's one small value that changes rarely", and "only the switch reads it and CSS handles the colours."
  - Cart in the store: it "changes often, and different components need different parts of it", so each one subscribes through a selector. "If the cart were one Context value, every component reading it would re-render on every cart change."
  - Starting theme: the last choice, "because people expect a setting they chose to still be there next time." Light on a first visit or for an invalid saved value.
  - The value holds `theme` and `toggleTheme`. `useTheme()` throws outside the provider, "so the mistake shows immediately."
- **Concepts explained:** Context has no selective subscription.
- **TODO:** Build the theme and styling. Known limit: a saved dark theme may flash light on reload, because the attribute is set in a `useEffect`.

## 2026-12-28 — Theme and styling

- **Did:** Added `ThemeProvider`, `useTheme()`, safe theme storage, `ThemeSwitch` and 6 tests. Styled the app in `index.css` with CSS variables per theme. 62 tests pass, statement coverage is 100%.
- **Options considered:** How to make the switch accessible; how components get their colours.
- **Decision & justification:** The switch is a real button with the switch role, "so screen readers hear 'Dark theme' and on or off, and Enter and Space both work." CSS changes the colours, so no component changed for the styling. I measured text contrast of at least 6:1 in both themes.
- **Concepts explained:** Why the app doesn't re-render: the `children` that `ThemeProvider` receives are "the same element as before, so React skips them." Measured: only `ThemeProvider` and `ThemeSwitch` re-rendered.
- **TODO:** Write the E2E tests.

## 2026-12-28 — E2E plan

- **Did:** Planned the Playwright tests. No code yet.
- **Options considered:** Extra journeys (reload, error and retry, removing an item). Locators in each spec vs helper functions vs a page object. `page.route` vs the real API. Reading: Playwright docs on mocking and isolation.
- **Decision & justification:**
  - Journeys: the four required ones plus reload and error + retry, "because those two prove things my unit tests can't." Reload also covers the wiring in `main.tsx`. Removing an item is left out, "since the component test already covers it."
  - Small helper functions, "because only a few steps repeat." A page object is "too much for about six tests on two pages."
  - `page.route`, "because CI then can't fail when FakeStore is slow or down, and I can trigger an error on demand." Trade-off: the tests don't prove the real API still sends the expected data, so I check that by hand on the deployed site.
- **Concepts explained:** Each test gets a new `BrowserContext`, so `localStorage` starts empty; a reload stays in the same context.
- **TODO:** Write the specs.

## 2026-12-28 — E2E tests

- **Did:** Wrote 6 Playwright tests in `products.spec.ts`, `cart.spec.ts` and `theme.spec.ts`, with shared steps in `helpers.ts`. Removed the starter spec. All 6 pass against the built app. To check that they can fail, I broke cart saving, fetching again after a failure, and setting `data-theme`, one at a time in a temporary copy. Each break failed only the matching test.
- **Options considered:** How to keep the tests off the internet; how to change pages in a test.
- **Decision & justification:** The fake API is set up before `page.goto`, and product images are written inline, so nothing depends on the network. Tests change pages by clicking links, because `page.goto` would reload the whole app.
- **Concepts explained:** None this step.
- **TODO:** Deploy to Vercel and open the PR.

## 2026-12-28 — E2E review fixes

- **Did:** Made two E2E checks stricter. The navigation test now looks for the "Cart" heading and the item quantity. The error test now checks the message text. All 6 E2E tests pass.
- **Options considered:** What a user sees only on the cart page; whether the error test should check the message.
- **Decision & justification:** The old check looked for a "Mug" heading, which is on both pages, so the test passed even when navigation didn't happen. The "Cart" heading and quantities are "what a user sees only on the cart page." I confirmed both tests now fail when the matching part is broken.
- **Concepts explained:** A test only proves navigation if it checks something unique to the new page.
- **Skills used:** /e2e-review
- **TODO:** Deploy to Vercel and open the PR.
