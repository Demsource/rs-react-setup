import type { Coords, Place, Units, Weather } from '../types';
import { WeatherCard } from './WeatherCard';

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; place: Place; weather: Weather; units: Units }
  | { status: 'error'; message: string };

interface SearchResultsProps {
  search: SearchState;
  isSaved: (coords: Coords) => boolean;
  onAdd: (place: Place, weather: Weather, units: Units) => void;
}

export function SearchResults({ search, isSaved, onAdd }: SearchResultsProps) {
  switch (search.status) {
    case 'idle':
      return <p>Search for a city to see its weather.</p>;
    case 'loading':
      return <output>Loading weather…</output>;
    case 'error':
      return <p role="alert">{search.message}</p>;
    case 'success':
      return (
        <WeatherCard
          place={search.place}
          weather={search.weather}
          units={search.units}
          saved={isSaved(search.place)}
          onAdd={() => onAdd(search.place, search.weather, search.units)}
        />
      );
  }
}
