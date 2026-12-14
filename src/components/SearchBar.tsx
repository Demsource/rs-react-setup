import { useState, type FormEvent } from 'react';
import { isUnits, type Units } from '../types';

interface SearchBarProps {
  onSearch: (query: string, units: Units) => void;
}

export function SearchBar({ onSearch }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const trimmed = query.trim();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (trimmed === '') return;
    onSearch(trimmed, units);
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="city">City</label>
      <input id="city" value={query} onChange={(e) => setQuery(e.target.value)} />

      <label htmlFor="units">Units</label>
      <select
        id="units"
        value={units}
        onChange={(e) => {
          const value = e.target.value;
          if (isUnits(value)) setUnits(value);
        }}
      >
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>

      <button type="submit" disabled={trimmed === ''}>
        Search
      </button>
    </form>
  );
}
