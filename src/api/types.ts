export interface PageInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export type CharacterStatus = 'Alive' | 'Dead' | 'unknown';

export type CharacterGender = 'Female' | 'Male' | 'Genderless' | 'unknown';

export interface Character {
  id: number;
  name: string;
  status: CharacterStatus;
  species: string;
  gender: CharacterGender;
  origin: { name: string };
  location: { name: string };
  image: string;
}

export interface CharacterListResponse {
  info: PageInfo;
  results: Character[];
}
