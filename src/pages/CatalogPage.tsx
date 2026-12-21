import { useLoaderData } from 'react-router';
import { CharacterList } from '../components/CharacterList.tsx';
import { Pagination } from '../components/Pagination.tsx';
import { SearchBar } from '../components/SearchBar.tsx';
import type { catalogLoader } from './catalogLoader.ts';

export function CatalogPage() {
  const { page, pages, search, characters } = useLoaderData<typeof catalogLoader>();

  return (
    <>
      <h1>Character Catalog</h1>
      <SearchBar page={page} search={search} />
      {characters.length === 0 ? (
        <p>No results for “{search}”.</p>
      ) : (
        <>
          <CharacterList characters={characters} />
          <Pagination page={page} pages={pages} search={search} />
        </>
      )}
    </>
  );
}
