# Decision log — Character Catalog (Task 2)

## 2026-12-21 — Router choice

- **Did:** Sketched routes, data layer, error handling and URL behavior. No code yet.
- **Options considered:** React Router vs TanStack Router. Criteria: nested layouts, params/search params, data-loading model, learning cost, fit with later state/query libraries. Reading: `docs/router.md`, TanStack Router docs.
- **Decision & justification:** React Router: "its nested routes, Outlet and data-mode loaders cover everything this app needs, the course materials teach it, and I'm already familiar with it."
- **Concepts explained:** Student explained that in data mode the old page and URL stay visible until the loader finishes, so a pending indicator is needed. Coach pointed to `HydrateFallback` for the first load; student explained that two loading states are needed: `HydrateFallback` for the first load and `useNavigation()` for every navigation after it.
- **TODO:** Choose data vs declarative mode; choose URL schema; decide how to show detail loading.

## 2026-12-21 — React Router mode

- **Did:** Chose the router mode. No code yet.
- **Options considered:** Data mode (loaders/actions) vs declarative mode (component-driven fetching). Criteria: where fetching, loading and errors live, and how each is tested. Reading: `docs/router.md` → Getting Started, data-router links.
- **Decision & justification:** Data mode: "the URL decides what this app fetches, so loaders keep fetching and errors in the routes instead of repeating useEffect, loading and error state in each component."
- **Concepts explained:** None new this step.
- **TODO:** Choose URL schema before building the list; decide how to test loaders (step 15).

## 2026-12-21 — Router foundation (steps 6–8)

- **Did:** Added the router, `RootLayout` with nav and `Outlet`, About page, 404 page and `RootError`. Replaced the starter `App` and its test with router and `RootError` tests.
- **Options considered:** No new decision point; this builds on the router and mode choices above.
- **Decision & justification:** Follows the logged choices of React Router and data mode.
- **Concepts explained:** Student explained `Link`/`NavLink` vs `<a>`, why `NavLink` to `/` only matches exactly, and why `RootError` replaces the layout. Coach pointed out that `statusText` can be empty.
- **TODO:** Handle empty `statusText`; keep the Catalog link active on list pages (step 10).

## 2026-12-21 — URL schema

- **Did:** Built the typed API client (`ApiError`, abort signal, tests) and fixed the empty `statusText`. Chose the URL schema.
- **Options considered:** Path segments (`/2/5?search=rick`), query params (`/?page=2&details=5&search=rick`), mixed (`/character/5?page=2&search=rick`). Criteria: fit with `Outlet`, what links must keep, route clashes, bad values, readability. Reading: `docs/router.md` → URL values, `useParams`, `useSearchParams`.
- **Decision & justification:** `/:page/:id` with `?search=`: "I chose path segments because the detail is a nested route that opens beside the list through an Outlet, and the page and selected item are always in the URL, so links, reloads and the Back button restore the same screen. Search stays in the query string because it's an optional filter."
- **Concepts explained:** Student explained that `as` is a promise to TypeScript, not a runtime check, and accepted that trade-off for this app.
- **TODO:** Validate `page` and `id` in loaders; keep the Catalog link active on list pages; choose how to show detail loading.

## 2026-12-21 — Detail loading state

- **Did:** Built the list with pagination, search synced to the URL, loading/empty/error states and scroll restoration (steps 11–12). Chose how the detail shows loading.
- **Options considered:** `useNavigation()` (loader waits) vs `<Suspense>` + `<Await>` (loader returns a promise). Criteria: what the user sees on click and on a direct link, where "not found" is handled, testability. Reading: React Router docs, Pending UI and Streaming with Suspense.
- **Decision & justification:** `<Suspense>` + `<Await>`: "the panel opens and the URL changes as soon as you click a card, and a slow character loads inside its own panel without holding up the list."
- **Concepts explained:** Student explained why the URL is the source of truth for search, why they chose `useNavigate()` over `<Form>`, and why `<Suspense>` needs `key={id}`. Coach found that the live API rate-limits (429) quick searches.
- **TODO:** Validate `id` in the detail loader; stub the API in tests to avoid 429s.

## 2026-12-21 — Unit test strategy

- **Did:** Built the detail panel with loading, error and close states, plus a bottom sheet on small screens (steps 13–14). 38 unit tests, 100% coverage (steps 16–17). The tests were started before this decision was logged, because the coach asked for it late.
- **Options considered:** Stubbing `fetch` with Vitest vs MSW. Criteria: setup, coupling to `fetch`, faking errors and slow responses, reuse in E2E. Reading: Vitest (Mocking requests), RTL intro.
- **Decision & justification:** Vitest stubs: "the app has only two GET endpoints behind one small client, so stubbing fetch covers success, errors and slow responses without another dependency." Accepted cost: tests are tied to `fetch`. Unit vs E2E: "Unit tests cover the logic and the states that are hard to trigger, such as URL building, bad ids, errors and loading; Playwright covers the main user journeys in a real browser, including reload, Back and scroll, which jsdom can't fully reproduce."
- **Concepts explained:** Student explained why the list isn't refetched when a detail opens, and why `character.catch(() => {})` prevents an unhandled rejection without hiding the error.
- **TODO:** Choose E2E scope and structure.

## 2026-12-21 — E2E scope and structure

- **Did:** Chose what the Playwright specs cover and how they're organized, then wrote them: 8 E2E tests with a shared API stub (step 19).
- **Options considered:** Required journeys only vs extras; page objects vs inline locators; live API vs `page.route` stubs. Criteria: repetition, readability, cost of UI changes, realism vs reliability. Reading: Playwright docs, Best Practices, Page object models, Mock APIs.
- **Decision & justification:** Journeys: "The four required ones, plus opening `/2/5?search=rick` directly and reloading it, and Back after a search, because those show that the URL really drives the screen." Structure: "Inline role-based locators plus one small shared helper for the API stub, because each spec stays readable on its own and a few short specs don't repeat enough to need page objects." Network: "Stubbed with `page.route`, because the live API's 429s would make tests fail at random; the cost is that we won't notice if the real API changes."
- **Concepts explained:** Student explained when page objects start to pay off, and why stubbing a third-party server still leaves a meaningful E2E test.
- **TODO:** Deploy; open the PR.
