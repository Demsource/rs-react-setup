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
