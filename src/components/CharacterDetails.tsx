import type { Character } from '../api/types.ts';

interface CharacterDetailsProps {
  character: Character;
}

export function CharacterDetails({ character }: CharacterDetailsProps) {
  return (
    <>
      <h2>{character.name}</h2>
      <img src={character.image} alt="" width={300} height={300} />
      <dl>
        <dt>Status</dt>
        <dd>{character.status}</dd>
        <dt>Species</dt>
        <dd>{character.species}</dd>
        <dt>Gender</dt>
        <dd>{character.gender}</dd>
        <dt>Origin</dt>
        <dd>{character.origin.name}</dd>
        <dt>Location</dt>
        <dd>{character.location.name}</dd>
      </dl>
    </>
  );
}
