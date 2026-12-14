import { isRecord } from '../api/guards';
import {
  isUnits,
  type Coords,
  type Place,
  type SavedLocation,
  type Units,
  type Weather,
} from '../types';

export function createSavedLocation(place: Place, weather: Weather, units: Units): SavedLocation {
  return {
    id: crypto.randomUUID(),
    name: place.country ? `${place.name}, ${place.country}` : place.name,
    latitude: place.latitude,
    longitude: place.longitude,
    units,
    weather,
    status: 'success',
  };
}

export function hasLocation(items: SavedLocation[], coords: Coords): boolean {
  return items.some(
    (item) => item.latitude === coords.latitude && item.longitude === coords.longitude,
  );
}

export function addLocation(items: SavedLocation[], location: SavedLocation): SavedLocation[] {
  return hasLocation(items, location) ? items : [...items, location];
}

export function removeById(items: SavedLocation[], id: string): SavedLocation[] {
  return items.filter((item) => item.id !== id);
}

export function updateById(
  items: SavedLocation[],
  id: string,
  change: (item: SavedLocation) => SavedLocation,
): SavedLocation[] {
  return items.map((item) => (item.id === id ? change(item) : item));
}

export function toLoading({ error: _error, ...item }: SavedLocation): SavedLocation {
  return { ...item, status: 'loading' };
}

export function toSuccess(
  { error: _error, ...item }: SavedLocation,
  weather: Weather,
): SavedLocation {
  return { ...item, status: 'success', weather };
}

export function toError(item: SavedLocation, message: string): SavedLocation {
  return { ...item, status: 'error', error: message };
}

const STATUSES: readonly string[] = ['idle', 'loading', 'success', 'error'];

function isWeather(value: unknown): value is Weather {
  return (
    isRecord(value) &&
    typeof value.tempC === 'number' &&
    typeof value.code === 'number' &&
    typeof value.fetchedAt === 'number'
  );
}

function isSavedLocation(value: unknown): value is SavedLocation {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.latitude === 'number' &&
    typeof value.longitude === 'number' &&
    typeof value.units === 'string' &&
    isUnits(value.units) &&
    typeof value.status === 'string' &&
    STATUSES.includes(value.status) &&
    (value.weather === undefined || isWeather(value.weather)) &&
    (value.error === undefined || typeof value.error === 'string')
  );
}

export function isSavedLocationArray(value: unknown): value is SavedLocation[] {
  return Array.isArray(value) && value.every((item) => isSavedLocation(item));
}
