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
