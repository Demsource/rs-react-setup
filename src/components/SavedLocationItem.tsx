import { useEffect } from 'react';
import { fetchWeather, isAbortError } from '../api/openMeteo';
import { toError, toLoading, toSuccess } from '../state/savedLocations';
import type { SavedLocation } from '../types';
import { formatTemperature } from '../utils/temperature';
import { formatTime } from '../utils/time';
import { describeWeatherCode } from '../utils/weatherCodes';

export type UpdateItem = (id: string, change: (item: SavedLocation) => SavedLocation) => void;

interface SavedLocationItemProps {
  item: SavedLocation;
  onUpdate: UpdateItem;
  onRemove: (id: string) => void;
}

export function SavedLocationItem({ item, onUpdate, onRemove }: SavedLocationItemProps) {
  const { id, status, latitude, longitude } = item;

  useEffect(() => {
    if (status !== 'loading') return;
    const controller = new AbortController();
    let ignore = false;

    fetchWeather({ latitude, longitude }, controller.signal)
      .then((weather) => {
        if (!ignore) onUpdate(id, (current) => toSuccess(current, weather));
      })
      .catch((error: unknown) => {
        if (ignore || isAbortError(error)) return;
        const message = error instanceof Error ? error.message : 'Something went wrong.';
        onUpdate(id, (current) => toError(current, message));
      });

    return () => {
      ignore = true;
      controller.abort();
    };
  }, [status, id, latitude, longitude, onUpdate]);

  return (
    <li>
      <h3>{item.name}</h3>
      {item.weather && (
        <p>
          {formatTemperature(item.weather.tempC, item.units)} ·{' '}
          {describeWeatherCode(item.weather.code)} · Updated {formatTime(item.weather.fetchedAt)}
        </p>
      )}
      {status === 'loading' && <output>Updating…</output>}
      {status === 'error' && <p role="alert">{item.error}</p>}
      <button
        type="button"
        onClick={() => onUpdate(id, toLoading)}
        disabled={status === 'loading'}
        aria-label={`Refetch ${item.name}`}
      >
        Refetch
      </button>
      <button type="button" onClick={() => onRemove(id)} aria-label={`Remove ${item.name}`}>
        Remove
      </button>
    </li>
  );
}
