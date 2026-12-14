export const UNITS = ['metric', 'imperial'] as const;
export type Units = (typeof UNITS)[number];

export function isUnits(value: string): value is Units {
  return (UNITS as readonly string[]).includes(value);
}

export type Status = 'idle' | 'loading' | 'success' | 'error';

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
