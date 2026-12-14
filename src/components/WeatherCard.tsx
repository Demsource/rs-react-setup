import type { Place, Units, Weather } from '../types';
import { formatTemperature } from '../utils/temperature';
import { describeWeatherCode } from '../utils/weatherCodes';

interface WeatherCardProps {
  place: Place;
  weather: Weather;
  units: Units;
  saved: boolean;
  onAdd: () => void;
}

export function WeatherCard({ place, weather, units, saved, onAdd }: WeatherCardProps) {
  return (
    <article aria-label={`Weather in ${place.name}`}>
      <h2>{place.country ? `${place.name}, ${place.country}` : place.name}</h2>
      <p>{formatTemperature(weather.tempC, units)}</p>
      <p>{describeWeatherCode(weather.code)}</p>
      <button type="button" onClick={onAdd} disabled={saved}>
        {saved ? 'Saved' : 'Add to saved'}
      </button>
    </article>
  );
}
