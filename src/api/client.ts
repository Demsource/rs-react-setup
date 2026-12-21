import type { Character, CharacterListResponse } from './types.ts';

const BASE_URL = 'https://rickandmortyapi.com/api/character';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`Request failed with status ${status}`);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(url: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new ApiError(response.status);
  }
  return response.json();
}

export async function fetchCharacters(
  page: number,
  search: string,
  signal?: AbortSignal,
): Promise<CharacterListResponse> {
  const params = new URLSearchParams({ page: String(page) });
  const name = search.trim();
  if (name) {
    params.set('name', name);
  }
  return (await request(`${BASE_URL}?${params}`, signal)) as CharacterListResponse;
}

export async function fetchCharacter(id: number, signal?: AbortSignal): Promise<Character> {
  return (await request(`${BASE_URL}/${id}`, signal)) as Character;
}
