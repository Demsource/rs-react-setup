import type { Character } from '../api/types.ts';
import { catalogPath } from '../utils/catalogPath.ts';
import { CharacterCard } from './CharacterCard.tsx';

interface CharacterListProps {
  characters: Character[];
  page: number;
  search: string;
}

export function CharacterList({ characters, page, search }: CharacterListProps) {
  return (
    <ul>
      {characters.map((character) => (
        <li key={character.id}>
          <CharacterCard character={character} to={catalogPath(page, search, character.id)} />
        </li>
      ))}
    </ul>
  );
}
