import { Outlet, useLoaderData } from 'react-router';
import { CharacterList } from '../components/CharacterList.tsx';
import { Pagination } from '../components/Pagination.tsx';
import { SearchBar } from '../components/SearchBar.tsx';
import type { catalogLoader } from './catalogLoader.ts';
import './CatalogPage.css';

export function CatalogPage() {
  const { page, pages, search, characters } = useLoaderData<typeof catalogLoader>();

  return (
    <>
      <h1>Character Catalog</h1>
      <SearchBar page={page} search={search} />
      <div className="catalog">
        <div className="catalog-list">
          {characters.length === 0 ? (
            <p>No results for “{search}”.</p>
          ) : (
            <>
              <CharacterList characters={characters} page={page} search={search} />
              <Pagination page={page} pages={pages} search={search} />
            </>
          )}
        </div>
        <Outlet />
      </div>
    </>
  );
}
