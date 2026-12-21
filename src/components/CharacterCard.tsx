import type { Character } from '../api/types.ts';

interface CharacterCardProps {
  character: Character;
}

export function CharacterCard({ character }: CharacterCardProps) {
  return (
    <article>
      <img loading="lazy" src={character.image} alt="" width={150} height={150} />
      <h2>{character.name}</h2>
      <p>
        {character.status} · {character.species}
      </p>
    </article>
  );
}
