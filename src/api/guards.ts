export interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
}

export interface ForecastResponse {
  current: { temperature_2m: number; weather_code: number };
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isGeocodingResult(value: unknown): value is GeocodingResult {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    typeof value.latitude === 'number' &&
    typeof value.longitude === 'number' &&
    (value.country === undefined || typeof value.country === 'string')
  );
}

export function isGeocodingResponse(data: unknown): data is GeocodingResponse {
  if (!isRecord(data)) return false;
  if (data.results === undefined) return true;
  return Array.isArray(data.results) && data.results.every(isGeocodingResult);
}

export function isForecastResponse(data: unknown): data is ForecastResponse {
  return (
    isRecord(data) &&
    isRecord(data.current) &&
    typeof data.current.temperature_2m === 'number' &&
    typeof data.current.weather_code === 'number'
  );
}
