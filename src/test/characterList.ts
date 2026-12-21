import type { CharacterListResponse } from '../api/types.ts';

export function characterList(name = 'Rick Sanchez', pages = 3): CharacterListResponse {
  return {
    info: { count: pages * 20, pages, next: null, prev: null },
    results: [
      {
        id: 1,
        name,
        status: 'Alive',
        species: 'Human',
        gender: 'Male',
        origin: { name: 'Earth' },
        location: { name: 'Earth' },
        image: 'https://example.com/1.jpeg',
      },
    ],
  };
}
