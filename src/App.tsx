/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import type { Units } from './types';

interface Submitted {
  query: string;
  units: Units;
}

export function App() {
  const [submitted, setSubmitted] = useState<Submitted | null>(null);

  return (
    <main>
      <h1>Weather Dashboard</h1>

      <section aria-label="Search">
        <SearchBar onSearch={(query, units) => setSubmitted({ query, units })} />
      </section>

      <section aria-label="Results">
        {submitted ? (
          <p>
            Searching for “{submitted.query}” in {submitted.units} units
          </p>
        ) : (
          <p>Search for a city to see its weather.</p>
        )}
      </section>
    </main>
  );
}
