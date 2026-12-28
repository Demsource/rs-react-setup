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
