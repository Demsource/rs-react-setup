import type { Character, CharacterListResponse } from '../api/types.ts';

export function character(id = 1, name = 'Rick Sanchez'): Character {
  return {
    id,
    name,
    status: 'Alive',
    species: 'Human',
    gender: 'Male',
    origin: { name: 'Earth' },
    location: { name: 'Citadel of Ricks' },
    image: `https://example.com/${id}.jpeg`,
  };
}

export function characterList(name = 'Rick Sanchez', pages = 3): CharacterListResponse {
  return {
    info: { count: pages * 20, pages, next: null, prev: null },
    results: [character(1, name)],
  };
}
