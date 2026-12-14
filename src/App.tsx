import { useCallback } from 'react';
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
