import { isStatus, isUnits } from '../types';
import { celsiusToFahrenheit, formatTemperature } from './temperature';
import { formatTime } from './time';
import { describeWeatherCode } from './weatherCodes';

describe('temperature', () => {
  it('converts Celsius to Fahrenheit', () => {
    expect(celsiusToFahrenheit(0)).toBe(32);
    expect(celsiusToFahrenheit(100)).toBe(212);
  });

  it('formats in the chosen units, rounded', () => {
    expect(formatTemperature(11.4, 'metric')).toBe('11 °C');
    expect(formatTemperature(11.4, 'imperial')).toBe('53 °F');
  });
});

describe('describeWeatherCode', () => {
  it('describes known codes and falls back for unknown ones', () => {
    expect(describeWeatherCode(61)).toBe('Slight rain');
    expect(describeWeatherCode(1234)).toBe('Unknown conditions');
  });
});

describe('formatTime', () => {
  it('shows hours and minutes', () => {
    expect(formatTime(new Date(2026, 0, 1, 14, 5).getTime())).toMatch(/0?2:05|14:05/u);
  });
});

describe('isUnits / isStatus', () => {
  it('accept known values and reject others', () => {
    expect(isUnits('imperial')).toBe(true);
    expect(isUnits('kelvin')).toBe(false);
    expect(isStatus('loading')).toBe(true);
    expect(isStatus('done')).toBe(false);
  });
});
