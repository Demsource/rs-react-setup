import { isForecastResponse, isGeocodingResponse } from './guards';

describe('isGeocodingResponse', () => {
  it('accepts results, and a response with no results (city not found)', () => {
    expect(isGeocodingResponse({ results: [{ name: 'A', latitude: 1, longitude: 2 }] })).toBe(true);
    expect(isGeocodingResponse({ generationtime_ms: 0.1 })).toBe(true);
  });

  it.each([
    null,
    'text',
    { results: 'x' },
    { results: [{ name: 'A', latitude: '1', longitude: 2 }] },
  ])('rejects %j', (value) => {
    expect(isGeocodingResponse(value)).toBe(false);
  });
});

describe('isForecastResponse', () => {
  it('accepts the fields the app uses', () => {
    expect(isForecastResponse({ current: { temperature_2m: 1, weather_code: 2 } })).toBe(true);
  });

  it.each([{}, { current: null }, { current: { temperature_2m: 1 } }])('rejects %j', (value) => {
    expect(isForecastResponse(value)).toBe(false);
  });
});
