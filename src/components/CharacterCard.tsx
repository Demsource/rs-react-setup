import { NavLink } from 'react-router';
import type { Character } from '../api/types.ts';

interface CharacterCardProps {
  character: Character;
  to: string;
}

export function CharacterCard({ character, to }: CharacterCardProps) {
  return (
    <article>
      <img loading="lazy" src={character.image} alt="" width={150} height={150} />
      <h2>
        <NavLink to={to} preventScrollReset>
          {character.name}
        </NavLink>
      </h2>
      <p>
        {character.status} · {character.species}
      </p>
    </article>
  );
}
