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
