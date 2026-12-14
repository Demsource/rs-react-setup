import type { Units } from '../types';

export function celsiusToFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

export function formatTemperature(tempC: number, units: Units): string {
  return units === 'imperial'
    ? `${Math.round(celsiusToFahrenheit(tempC))} °F`
    : `${Math.round(tempC)} °C`;
}
