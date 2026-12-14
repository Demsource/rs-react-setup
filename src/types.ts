export const UNITS = ['metric', 'imperial'] as const;
export type Units = (typeof UNITS)[number];

export function isUnits(value: string): value is Units {
  return (UNITS as readonly string[]).includes(value);
}

export const STATUSES = ['idle', 'loading', 'success', 'error'] as const;
export type Status = (typeof STATUSES)[number];

export function isStatus(value: string): value is Status {
  return (STATUSES as readonly string[]).includes(value);
}

export interface Coords {
  latitude: number;
  longitude: number;
}

export interface Weather {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation extends Coords {
  id: string;
  name: string;
  units: Units;
  weather?: Weather;
  status: Status;
  error?: string;
}

export interface Place extends Coords {
  name: string;
  country?: string;
}

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; place: Place; weather: Weather; units: Units }
  | { status: 'error'; message: string };
