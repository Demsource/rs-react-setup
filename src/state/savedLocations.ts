import type { Coords, Place, SavedLocation, Units, Weather } from '../types';

// Pure helpers: every change to the saved list goes through here, so the
// idle → loading → success/error transitions live in one file and can be tested without React.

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
