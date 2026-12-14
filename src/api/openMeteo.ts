import type { Coords, Weather } from '../types';
import { isForecastResponse, isGeocodingResponse, type GeocodingResult } from './guards';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(
      `The weather service is unavailable (HTTP ${response.status}). Try again later.`,
    );
  }
  return response.json();
}

export async function geocodeCity(name: string, signal?: AbortSignal): Promise<GeocodingResult> {
  const params = new URLSearchParams({ name, count: '1' });
  const data = await getJson(`${GEOCODING_URL}?${params}`, signal);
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
  const data = await getJson(`${FORECAST_URL}?${params}`, signal);
  if (!isForecastResponse(data)) throw new Error('Unexpected response from the weather service.');

  return {
    tempC: data.current.temperature_2m,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
}
