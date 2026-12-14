import type { SavedLocation } from '../types';
import {
  addLocation,
  createSavedLocation,
  hasLocation,
  isSavedLocationArray,
  removeById,
  toError,
  toLoading,
  toSuccess,
  updateById,
} from './savedLocations';

const weather = { tempC: 10, code: 0, fetchedAt: 1 };

function item(id: string, latitude = 1): SavedLocation {
  return { id, name: id, latitude, longitude: 2, units: 'metric', status: 'success', weather };
}

describe('createSavedLocation', () => {
  it('builds a successful item with an id and country in the name', () => {
    const created = createSavedLocation(
      { name: 'Paris', country: 'France', latitude: 1, longitude: 2 },
      weather,
      'imperial',
    );
    expect(created).toMatchObject({ name: 'Paris, France', units: 'imperial', status: 'success' });
    expect(created.id).toEqual(expect.any(String));
  });

  it('uses the bare name when there is no country', () => {
    expect(
      createSavedLocation({ name: 'X', latitude: 0, longitude: 0 }, weather, 'metric').name,
    ).toBe('X');
  });
});

describe('list helpers', () => {
  it('adds a new location', () => {
    expect(addLocation([item('a')], item('b', 5))).toHaveLength(2);
  });

  it('skips a duplicate with the same coordinates', () => {
    const list = [item('a')];
    expect(addLocation(list, item('b'))).toBe(list);
    expect(hasLocation(list, { latitude: 1, longitude: 2 })).toBe(true);
  });

  it('removes only the matching id', () => {
    expect(removeById([item('a'), item('b', 5)], 'a').map((i) => i.id)).toEqual(['b']);
  });

  it('updates only the matching id', () => {
    const result = updateById([item('a'), item('b', 5)], 'b', toLoading);
    expect(result.map((i) => i.status)).toEqual(['success', 'loading']);
  });
});

describe('status transitions', () => {
  it('toLoading sets loading and clears the error', () => {
    const result = toLoading({ ...item('a'), status: 'error', error: 'boom' });
    expect(result.status).toBe('loading');
    expect(result).not.toHaveProperty('error');
  });

  it('toSuccess stores the new weather and clears the error', () => {
    const fresh = { tempC: 20, code: 1, fetchedAt: 2 };
    const result = toSuccess({ ...item('a'), error: 'old' }, fresh);
    expect(result).toMatchObject({ status: 'success', weather: fresh });
    expect(result).not.toHaveProperty('error');
  });

  it('toError keeps the old weather and sets the message', () => {
    expect(toError(item('a'), 'Failed')).toMatchObject({
      status: 'error',
      error: 'Failed',
      weather,
    });
  });
});

describe('isSavedLocationArray', () => {
  it('accepts valid items', () => {
    expect(
      isSavedLocationArray([item('a'), { ...item('b'), weather: undefined, error: 'x' }]),
    ).toBe(true);
  });

  it.each([
    ['not an array', { id: 'a' }],
    ['a missing id', [{ ...item('a'), id: 1 }]],
    ['unknown units', [{ ...item('a'), units: 'kelvin' }]],
    ['unknown status', [{ ...item('a'), status: 'done' }]],
    ['broken weather', [{ ...item('a'), weather: { tempC: '10' } }]],
    ['a non-string error', [{ ...item('a'), error: 42 }]],
    ['null entries', [null]],
  ])('rejects %s', (_label, value) => {
    expect(isSavedLocationArray(value)).toBe(false);
  });
});
