import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

const isNumberArray = (value: unknown): value is number[] =>
  Array.isArray(value) && value.every((n) => typeof n === 'number');

function setup() {
  return renderHook(() => useLocalStorage('key', [0], isNumberArray));
}

describe('useLocalStorage', () => {
  it('uses the initial value when nothing is stored', () => {
    expect(setup().result.current[0]).toEqual([0]);
  });

  it('reads valid stored data', () => {
    localStorage.setItem('key', '[1,2]');
    expect(setup().result.current[0]).toEqual([1, 2]);
  });

  it('falls back to the initial value for broken JSON', () => {
    localStorage.setItem('key', '{broken');
    expect(setup().result.current[0]).toEqual([0]);
  });

  it('falls back to the initial value for data that fails validation', () => {
    localStorage.setItem('key', '["a"]');
    expect(setup().result.current[0]).toEqual([0]);
  });

  it('writes changes back to storage', () => {
    const { result } = setup();
    act(() => result.current[1]([7]));
    expect(result.current[0]).toEqual([7]);
    expect(localStorage.getItem('key')).toBe('[7]');
  });

  it('keeps working when storage cannot be written', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    const { result } = setup();
    act(() => result.current[1]([9]));
    expect(result.current[0]).toEqual([9]);
  });
});
