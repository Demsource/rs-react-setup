import { useCallback, useEffect, useState } from 'react';
import { isAbortError, searchCityWeather } from './api/openMeteo';
import { SearchBar } from './components/SearchBar';
import { SavedLocations } from './components/SavedLocations';
import { SearchResults, type SearchState } from './components/SearchResults';
import {
  addLocation,
  createSavedLocation,
  hasLocation,
  removeById,
  updateById,
} from './state/savedLocations';
import type { SavedLocation, Units } from './types';

interface SearchRequest {
  query: string;
  units: Units;
  id: number;
}

export function App() {
  const [request, setRequest] = useState<SearchRequest | null>(null);
  const [search, setSearch] = useState<SearchState>({ status: 'idle' });
  const [items, setItems] = useState<SavedLocation[]>([]);

  // Stable identity: rows list it as an effect dependency.
  const updateItem = useCallback(
    (id: string, change: (item: SavedLocation) => SavedLocation) =>
      setItems((prev) => updateById(prev, id, change)),
    [],
  );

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
      .then(({ place, weather }) => {
        if (!ignore) setSearch({ status: 'success', place, weather, units });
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
        <SearchResults
          search={search}
          isSaved={(coords) => hasLocation(items, coords)}
          onAdd={(place, weather, chosenUnits) =>
            setItems((prev) => addLocation(prev, createSavedLocation(place, weather, chosenUnits)))
          }
        />
      </section>

      <section aria-label="Saved locations">
        <h2>Saved locations</h2>
        <SavedLocations
          items={items}
          onUpdate={updateItem}
          onRemove={(id) => setItems((prev) => removeById(prev, id))}
        />
      </section>
    </main>
  );
}
