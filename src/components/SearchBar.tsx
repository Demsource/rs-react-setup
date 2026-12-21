import { useState } from 'react';
import { useNavigate } from 'react-router';
import { catalogPath } from '../utils/catalogPath.ts';

interface SearchBarProps {
  page: number;
  search: string;
}

export function SearchBar({ page, search }: SearchBarProps) {
  const navigate = useNavigate();
  const [value, setValue] = useState(search);
  const [synced, setSynced] = useState({ page, search });

  if (page !== synced.page || search !== synced.search) {
    setSynced({ page, search });
    setValue(search);
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void navigate(catalogPath(1, value.trim()));
      }}
    >
      <label htmlFor="search">Search by name</label>{' '}
      <input
        id="search"
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />{' '}
      <button type="submit">Search</button>
    </form>
  );
}
