import type { GeocodingResult } from '../api/guards';
import type { Units, Weather } from '../types';
import { WeatherCard } from './WeatherCard';

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; city: GeocodingResult; weather: Weather; units: Units }
  | { status: 'error'; message: string };

export function SearchResults({ search }: { search: SearchState }) {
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
          name={search.city.name}
          country={search.city.country}
          weather={search.weather}
          units={search.units}
        />
      );
  }
}
