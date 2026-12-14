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
