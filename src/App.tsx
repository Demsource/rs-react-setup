import { useEffect, useState } from 'react';
import { isAbortError, searchCityWeather } from './api/openMeteo';
import { SearchBar } from './components/SearchBar';
import { SearchResults, type SearchState } from './components/SearchResults';
import type { Units } from './types';

interface SearchRequest {
  query: string;
  units: Units;
  id: number;
}

export function App() {
  const [request, setRequest] = useState<SearchRequest | null>(null);
  const [search, setSearch] = useState<SearchState>({ status: 'idle' });

  function handleSearch(query: string, units: Units) {
    setRequest((prev) => ({ query, units, id: (prev?.id ?? 0) + 1 }));
    setSearch({ status: 'loading' });
  }

  const query = request?.query;
  const units = request?.units;
  const requestId = request?.id;

  useEffect(() => {
    if (query === undefined || units === undefined || requestId === undefined) return;

    const controller = new AbortController();
    let ignore = false;

    searchCityWeather(query, controller.signal)
      .then(({ city, weather }) => {
        if (!ignore) setSearch({ status: 'success', city, weather, units });
      })
      .catch((error: unknown) => {
        if (ignore || isAbortError(error)) return;
        const message = error instanceof Error ? error.message : 'Something went wrong.';
        setSearch({ status: 'error', message });
      });

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [query, units, requestId]);

  return (
    <main>
      <h1>Weather Dashboard</h1>

      <section aria-label="Search">
        <SearchBar onSearch={handleSearch} />
      </section>

      <section aria-label="Results">
        <SearchResults search={search} />
      </section>
    </main>
  );
}
