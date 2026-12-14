# Decision log — Weather Dashboard (Task 1)

## 2026-12-14 — Part 0: App plan (components, state, fetching, errors)

- **Did:** Planned the app before writing code. No code changed.
- **Options considered:** Coach asked where state lives, who starts each fetch, where each kind of failure shows, and whether a row gets its own component. Reading: `docs/TASK.md`, `docs/hooks.md`.
- **Decision & justification:** Components: `SearchBar`, `WeatherCard`, `SavedLocations`, `SavedLocationItem`, `ErrorBoundary`.
  - The saved list and the current result live in `App`, the closest common parent of the siblings, because "Add to saved" needs the result and the list setter in the same place.
  - `SearchBar` keeps only its own form state and reports submits, so it stays a plain form that's easy to test.
  - Search and refetch both start in `App` (or a hook `App` uses) and share one `fetchWeather(coords, units)` helper. Only the state they update differs.
  - A failed search shows a message in the results area. A failed refetch shows an error in that row only. Render crashes go to the Error Boundary, because the boundary can't catch async or event-handler errors.
  - `SavedLocationItem` is split out so each row switches its own views, `SavedLocations` becomes a plain `.map()`, and a row can be tested alone.
- **Concepts explained:** The student explained lifting state up and what an Error Boundary can and can't catch. No re-teaching was needed.
- **TODO:** How a click reaches `useEffect` (Part 3). `useState` vs `useReducer` for the list (Part 4). The `useLocalStorage` boundary (Part 5). Exact boundary placement (Part 6).

## 2026-12-14 — Part 1: Layout, controlled search input, units selector

- **Did:** Added `SearchBar` (controlled city input, metric/imperial `<select>`, form submit) and `src/types.ts` (`UNITS`, `Units`, `isUnits`). `App` shows the submitted query in a results section.
- **Options considered:** Coach asked where the shared `Units` type lives, how to turn the `<select>` string into `Units` without `any` or a blind cast, and what an empty search should do.
- **Decision & justification:** `Units` is derived from one `UNITS` array in `src/types.ts`, and the `isUnits` type guard checks the select's value before it's stored. An empty or whitespace-only city can't be submitted: the button is disabled and the handler checks too. Used form `onSubmit` with `preventDefault()` so Enter and the button go through one path and the page doesn't reload.
- **Concepts explained:** Controlled inputs, type guards, form submission.
- **TODO:** Run `pnpm format:fix`. Answer the questions about the safe cast and the duplicate empty-input check.

## 2026-12-15 — Part 2: API layer design (units, response typing, abort)

- **Did:** Designed the API layer before coding: `geocodeCity(name, signal)` and `fetchWeather(coords, signal)`, plus type guards for each response.
- **Options considered:** Coach asked what the `tempC` field name means for imperial locations, how to get from `unknown` JSON to typed data without `any`, and whether the helpers accept an `AbortSignal`.
- **Decision & justification:**
  - Always request Celsius and convert to °F only when displaying, using the location's `units`, because `tempC` says the stored number is Celsius and requesting °F would make the field name lie. The user still sees their selected units. This deliberately interprets "fetch in the selected units" as display units.
  - Parse responses with one type guard per response (`typeof`/`in` checks), the same tool as `isUnits`, and throw a readable `Error` if the check fails.
  - Both helpers take an optional `signal` passed to `fetch`, so Part 3's cleanup can abort them. Aborted requests are skipped, never shown as errors.
  - `geocodeCity` throws "City not found" when there are no results.
  - Changes the Part 0 signature `fetchWeather(coords, units)` to `fetchWeather(coords, signal)`, since units no longer affect the request.
- **Concepts explained:** Narrowing `unknown` with type guards, `AbortController`/`AbortSignal`.
- **TODO:** Implement the helpers and the °C→°F display conversion. Check how an aborted `fetch` error is identified.

## 2026-12-15 — Part 3: Search fetch through useEffect, with cleanup

- **Did:** Finished Part 2 fixes: `isAbortError`, readable network/JSON errors with `cause`, a separate error message for each service. Designed how a submit reaches the effect.
- **Options considered:** A) depend on the submitted `{query, units}` object vs that plus a fresh id per submit. B) clean up with abort, an `ignore` flag, or both. C) effect inline in `App` vs a custom hook. Criteria: same-city resubmit, a late response overwriting a newer one, real cancellation, StrictMode double run, testability. Reading: `docs/hooks.md` → useEffect ("Fetching data with Effects").
- **Decision & justification:**
  - A: `{query, units, id}` with a new id on every submit, so searching the same city again always fetches, and the effect depends on plain values `[query, units, id]`, not on whether the object is new.
  - B: both. Abort stops the network request. The `ignore` flag catches a response that already resolved before cleanup ran, which abort can't undo. So A's late response can't overwrite B's. Under StrictMode the first run is aborted and its AbortError is skipped.
  - C: inline in `App` for now. Whether to extract a hook is decided in Part 5.
- **Concepts explained:** Effect cleanup, race conditions, StrictMode running effects twice (two requests in the Network tab, one result shown).
- **TODO:** Implement it, including loading and error UI. Planned test: mock `fetch` with promises the test controls, search A then B, resolve B before A, and check that only B is shown.

## 2026-12-15 — Part 3 (implementation): Search state, loading and error UI

- **Did:** Search runs through `useEffect` in `App` using the logged Part 3 design. Added `SearchResults` (handles each status), `WeatherCard`, a weather-code lookup (`describeWeatherCode`) and `searchCityWeather`.
- **Options considered:** Coach asked: separate `loading`/`error`/`result` variables vs one value with a `status` field; whether to set loading in the submit handler or in the effect; how loading and errors are announced to screen readers; what the results area shows before the first search.
- **Decision & justification:**
  - One `SearchState` value (`idle | loading | success | error`), each status carrying only the data it needs, so loading and an error at the same time can't be represented.
  - Loading is set in the submit handler together with the new request, which saves a render and avoids calling setState directly in an effect body (a known warning in React's hooks lint plugin).
  - Loading text uses `<output>` (built-in `role="status"`, announced politely). The error uses `role="alert"` (announced immediately).
  - Before any search, the results area says "Search for a city to see its weather."
- **Concepts explained:** Discriminated unions, live regions (`status` vs `alert`).
- **TODO:** Explain why `units` is an effect dependency. "Add to saved" does nothing until Part 4. Write the stale-response test (Part 7).

## 2026-12-15 — Part 4: Saved-locations state (useState vs useReducer)

- **Did:** Decided how the saved list is managed. Also answered Part 3 follow-ups: `units` is an effect dependency because the effect reads it when it saves the result (leaving it out would use an old value and trigger an exhaustive-deps warning). Changing the dropdown without submitting does nothing. `GeocodingResult` will be converted into the app's own type at the API boundary, so components never import from `api/guards`.
- **Options considered:** `useState` with updates computed in each handler vs `useReducer` with named actions. Criteria: how many places change an item's status, whether the lifecycle is visible in one place, testing the update logic without React, fitting `useLocalStorage` in Part 5. Reading: `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:**
  - Chose `useState`, because the list itself is simple. Status changes live in pure helpers in `src/state/savedLocations.ts` (`toLoading`, `toSuccess`, `toError`). That gives the "all changes in one place, testable without React" benefit of a reducer without the action boilerplate, and hands `useLocalStorage` a plain value and setter in Part 5. These helpers are what Part 7 tests, in place of the reducer `docs/TASK.md` mentions.
  - Ids come from `crypto.randomUUID()`, a unique string built into modern browsers (on https and localhost) and Node.
  - The same city can't be saved twice; duplicates are matched by coordinates, and the search card's button becomes a disabled "Saved".
  - A new item starts as `'success'` with the weather from the search.
- **Concepts explained:** Immutable updates, pure state helpers vs reducers.
- **TODO:** Implement add, remove and refetch.

## 2026-12-15 — Part 4 (implementation): Add, remove, per-item refetch

- **Did:** Added `SavedLocations` and `SavedLocationItem`, the pure helpers in `src/state/savedLocations.ts`, the `Place` type at the API boundary, and a "Saved" state on the search card.
- **Options considered:** Coach asked where the refetch effect lives (in `App`, as planned in Part 0, or in the row) and what triggers it (a request id or the item's status). Also: whether a failed row keeps its old weather, and what happens on reload while an item is loading.
- **Decision & justification:**
  - The refetch effect sits in the row because its lifetime matches the row, so removing the row cancels its request automatically. This changes the Part 0 plan, where `App` started refetches.
  - It's triggered by `status === 'loading'` because the item's status is already the source of truth, and the disabled Refetch button means no request id is needed to tell clicks apart.
  - A failed row keeps its last weather, since the last known data is more useful than nothing. It will show "Updated HH:MM" from `fetchedAt` so the user can tell how old the data is.
  - Reloading while an item is `'loading'` needs no special handling, because the row's effect runs when the row appears and fetches again.
- **Concepts explained:** Effect lifetime tied to a component, stable callbacks with `useCallback`.
- **TODO:** Add "Updated HH:MM". Fix the lint warning about `App`'s length (handled in Part 5).

## 2026-12-15 — Part 5: Custom hook boundary (useLocalStorage, useWeatherSearch)

- **Did:** Decided what gets extracted into hooks.
- **Options considered:** A) a generic vs a `SavedLocation`-specific `useLocalStorage`. B) trusting `JSON.parse` vs validating with a type guard. C) extracting the search effect and/or the row refetch vs keeping them inline. Criteria: reuse, testing with `renderHook`, broken/outdated/empty stored data, readability of `App`. Reading: `docs/hooks.md` → Custom Hooks.
- **Decision & justification:**
  - A: generic `useLocalStorage<T>(key, initial, isValid)`, so it can be reused for any value. The `SavedLocation` knowledge comes in through the `isValid` guard.
  - B: validate with a type guard such as `isSavedLocationArray`. Broken, outdated or empty data falls back to `initial`, and `JSON.parse` errors and storage write errors are caught.
  - C: move the search effect into `useWeatherSearch`, so `App` reads as layout and the lint warning goes away. The row refetch stays inline, because it's small and already lives in one place.
- **Concepts explained:** Custom hooks as reusable stateful logic, validating data at trust boundaries.
- **TODO:** Implement both hooks.

## 2026-12-15 — Part 5 (implementation): useLocalStorage, useWeatherSearch

- **Did:** Added generic `useLocalStorage<T>(key, initial, isValid)` (lazy read and validation, write on change, errors caught), `isSavedLocationArray`, and `useWeatherSearch` (the search effect moved out of `App`). Added "Updated HH:MM" on saved rows. Fixed the lint warning about `App`'s length.
- **Options considered:** Implemented the logged Part 5 decision. Coach asked how often storage is read, and pointed out that `STATUSES` repeats the `Status` type and that `useWeatherSearch` imports `SearchState` from a component file.
- **Decision & justification:** Used a lazy `useState` initializer, so storage is read and validated only on the first render.
- **Concepts explained:** Lazy state initialization, keeping hooks independent of component files.
- **TODO:** Run `pnpm format:fix` (empty `catch`). Decide whether a failed save should be silent, and add a comment either way. Derive `Status` from one array, as `Units` is. Move `SearchState` out of the component file.

## 2026-12-15 — Part 6: Error Boundary design

- **Did:** Designed the Error Boundary.
- **Options considered:** A) placement: whole app, sections, or both. B) recovery: reset the boundary, reload the page, or both. C) what's logged vs shown. D) how the test button throws during render. Criteria: one crashing section leaving search working, an error repeating after recovery, user message vs developer log, testability. Reading: `docs/README.md` → React Error Boundary.
- **Decision & justification:**
  - A: both. An outer boundary around the whole `App` is the last resort. Inner boundaries around the results area and the saved list mean one crashing section leaves search working.
  - B: a friendly message plus "Try again", which resets the boundary and renders its children fresh. The outer fallback also offers "Reload page", in case the same error keeps happening.
  - C: `console.error(error, info.componentStack)` in `componentDidCatch`. The user only sees the friendly text. Tests mock `console.error` so their output stays clean.
  - D: a `CrashTest` component inside the results boundary. Its `onClick` only sets `shouldThrow`, and the component throws while rendering on the next render. After "Try again" it mounts fresh with `shouldThrow` false, so it doesn't crash straight away.
- **Concepts explained:** Boundaries catch render errors only (not errors in event handlers or async code). React also logs caught errors itself in development.
- **TODO:** Implement it. Planned test: click the crash button, check that the fallback (`role="alert"`) appears, click "Try again", and check that the normal UI is back.

## 2026-12-15 — Part 6 (implementation): Error Boundary and crash test

- **Did:** Added the `ErrorBoundary` class (`getDerivedStateFromError`, `componentDidCatch` logging, `reset`) and `CrashTest`, which throws during render. Wrapped `App` in an outer boundary in `main.tsx` (with "Reload page"), and the results area and saved list in inner boundaries. Part 5 leftovers done: formatting fixed, the empty `catch` now has a comment (storage full or disabled, so the app keeps working in memory and the console stays clean), `Status` is derived from `STATUSES`, and `SearchState` moved to `types.ts`.
- **Options considered:** Coach asked whether to write one boundary class configured by props or separate classes for the outer and inner boundaries.
- **Decision & justification:** One class, because all three boundaries do the same job (catch, log, show a fallback, reset). Only the message text and the Reload button differ, and props cover that, while two classes would duplicate the error-handling logic.
- **Concepts explained:** An inner "Try again" re-renders with the same state, so an error caused by data can happen again, which is why the outer fallback offers a reload. Search errors and fallbacks share `role="alert"`, so tests should find a fallback by its text.
- **TODO:** Test the boundary (Part 7).

## 2026-12-15 — Part 7: Test strategy

- **Did:** Chose the test strategy.
- **Options considered:** A) what deserves a test: helpers, hooks, components, and what to leave out. B) network mocking: spying on `fetch`, `vi.mock` of `api/openMeteo`, or MSW. C) one pass now vs tests added part by part. Criteria: tests surviving renames, controlling the order responses arrive in, coverage of `api/`, reaching ≥80% statements without trivial tests. Reading: `docs/README.md` → Vitest and React Testing Library (Guiding Principles, query priority).
- **Decision & justification:**
  - A: test behavior the user sees: the search flow with its loading and error states, add/remove/refetch, the boundary fallback and recovery, and `useLocalStorage` with `renderHook`. Also test the pure helpers and type guards directly, because they're cheap and hold the logic. Don't test internals such as state shape, `useCallback`, or how a component is split up, so renames don't break tests.
  - B: `vi.spyOn(globalThis, 'fetch')` with promises the test controls, so the test decides the order responses arrive in (for the stale-response test) and the real `api/` code runs and counts toward coverage. Mocking `api/openMeteo` with `vi.mock` would skip that code, and MSW is more setup than this project needs.
  - C: one pass now, because the code is already built and testing it as a whole checks the parts work together. From here on, add tests with each change.
- **Concepts explained:** Behavior vs implementation-detail tests, test-controlled promises for async ordering.
- **TODO:** Write the tests, replace the placeholder smoke test, and reach ≥80% statement coverage with `pnpm coverage`.

## 2026-12-15 — Part 7 (implementation): Tests

- **Did:** 53 tests in 6 files: pure helpers, type guards, `useLocalStorage` (`renderHook`), the search flow (loading, success, units, empty input, not found, network and HTTP errors, stale response), the saved list (add/"Saved", remove, refetch success and failure, restore after reload) and the Error Boundary (fallback, Try again, Reload option). `fetch` is spied on with test-controlled promises. `vitest.setup.ts` restores mocks and clears storage after each test. Coverage: 94% statements, 89% branches, 99% functions, 98% lines.
- **Options considered:** Implemented the logged Part 7 strategy.
- **Decision & justification:** As logged in Part 7. Part 1 follow-ups answered by the student:
  - `UNITS as readonly string[]` is safe because it only widens the type from the tuple of the two unit strings to `readonly string[]`. Every element really is a string, so nothing false is claimed, and `.includes()` needs the wider type to accept a plain string.
  - The empty-input check in `handleSubmit` is a backup. The disabled button already blocks clicks and Enter, but the check guards against the button changing or the form being submitted from code, so a blank query can never reach `onSearch`.
- **Concepts explained:** Proving a test can fail (remove the `ignore` check and watch it fail). Tearing down with `unmount` rather than clearing the DOM by hand.
- **TODO:** Use `unmount` in the reload test.

## 2026-12-15 — Part 8: Deployment host

- **Did:** Chose where to deploy.
- **Options considered:** GitHub Pages (Actions workflow or the `gh-pages` package, served at `/repo-name/`, so it needs Vite's `base`) vs Netlify or Vercel (connect the repo, set the build command and output folder). Criteria: automatic redeploys, setup cost, sub-path vs root, whether the deployment settings are visible to a reviewer. Reading: Vite's "Deploying a Static Site".
- **Decision & justification:** Vercel. It recognises a Vite app with no settings and serves it at the root, so there's no base path to configure. Every push redeploys automatically, and each PR gets its own preview link.
- **Concepts explained:** Base paths for apps served from a sub-path. Matching the host's Node version to `.nvmrc`.
- **TODO:** Deploy, check the live app, open the PR into `functional-components` with the live link.
