import type { Units, Weather } from '../types';
import { formatTemperature } from '../utils/temperature';
import { describeWeatherCode } from '../utils/weatherCodes';

interface WeatherCardProps {
  name: string;
  country?: string;
  weather: Weather;
  units: Units;
}

export function WeatherCard({ name, country, weather, units }: WeatherCardProps) {
  return (
    <article aria-label={`Weather in ${name}`}>
      <h2>{country ? `${name}, ${country}` : name}</h2>
      <p>{formatTemperature(weather.tempC, units)}</p>
      <p>{describeWeatherCode(weather.code)}</p>
      <button type="button">Add to saved</button>
    </article>
  );
}
