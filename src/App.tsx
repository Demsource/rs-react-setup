import { useCallback } from 'react';
import { CrashTest } from './components/CrashTest';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SearchBar } from './components/SearchBar';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import { SavedLocations } from './components/SavedLocations';
import { SearchResults } from './components/SearchResults';
import {
  addLocation,
  createSavedLocation,
  hasLocation,
  isSavedLocationArray,
  removeById,
  updateById,
} from './state/savedLocations';
import type { SavedLocation } from './types';

const STORAGE_KEY = 'weather-dashboard:saved-locations';

export function App() {
  const { search, startSearch } = useWeatherSearch();
  const [items, setItems] = useLocalStorage<SavedLocation[]>(STORAGE_KEY, [], isSavedLocationArray);

  const updateItem = useCallback(
    (id: string, change: (item: SavedLocation) => SavedLocation) =>
      setItems((prev) => updateById(prev, id, change)),
    [setItems],
  );

  return (
    <main>
      <h1>Weather Dashboard</h1>

      <section aria-label="Search">
        <SearchBar onSearch={startSearch} />
      </section>

      <section aria-label="Results">
        <ErrorBoundary title="The results could not be shown.">
          <SearchResults
            search={search}
            isSaved={(coords) => hasLocation(items, coords)}
            onAdd={(place, weather, chosenUnits) =>
              setItems((prev) =>
                addLocation(prev, createSavedLocation(place, weather, chosenUnits)),
              )
            }
          />
          <CrashTest />
        </ErrorBoundary>
      </section>

      <section aria-label="Saved locations">
        <h2>Saved locations</h2>
        <ErrorBoundary title="The saved locations could not be shown.">
          <SavedLocations
            items={items}
            onUpdate={updateItem}
            onRemove={(id) => setItems((prev) => removeById(prev, id))}
          />
        </ErrorBoundary>
      </section>
    </main>
  );
}
