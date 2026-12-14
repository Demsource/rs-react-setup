import type { Coords, Place, Weather } from '../types';
import { isForecastResponse, isGeocodingResponse, type GeocodingResult } from './guards';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
  );
}

async function getJson(url: string, service: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new Error('Network error. Check your connection and try again.', { cause: error });
  }

  if (!response.ok) {
    throw new Error(`The ${service} is unavailable (HTTP ${response.status}). Try again later.`);
  }

  try {
    return await response.json();
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new Error(`Unexpected response from the ${service}.`, { cause: error });
  }
}

export async function geocodeCity(name: string, signal?: AbortSignal): Promise<GeocodingResult> {
  const params = new URLSearchParams({ name, count: '1' });
  const data = await getJson(`${GEOCODING_URL}?${params}`, 'city search', signal);
  if (!isGeocodingResponse(data)) throw new Error('Unexpected response from the city search.');

  const city = data.results?.[0];
  if (!city) throw new Error(`City "${name}" was not found.`);
  return city;
}

export async function fetchWeather(coords: Coords, signal?: AbortSignal): Promise<Weather> {
  const params = new URLSearchParams({
    latitude: String(coords.latitude),
    longitude: String(coords.longitude),
    current: 'temperature_2m,weather_code',
  });
  const data = await getJson(`${FORECAST_URL}?${params}`, 'weather service', signal);
  if (!isForecastResponse(data)) throw new Error('Unexpected response from the weather service.');

  return {
    tempC: data.current.temperature_2m,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
}

export async function searchCityWeather(
  name: string,
  signal?: AbortSignal,
): Promise<{ place: Place; weather: Weather }> {
  const city = await geocodeCity(name, signal);
  const weather = await fetchWeather(city, signal);
  const place: Place = { name: city.name, latitude: city.latitude, longitude: city.longitude };
  if (city.country) place.country = city.country;
  return { place, weather };
}
