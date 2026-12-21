import type { LoaderFunctionArgs } from 'react-router';
import { ApiError, fetchCharacters } from '../api/client.ts';
import type { Character } from '../api/types.ts';
import { notFound } from '../utils/notFound.ts';
import { parsePositiveInt } from '../utils/parsePositiveInt.ts';

export interface CatalogData {
  page: number;
  pages: number;
  search: string;
  characters: Character[];
}

export async function catalogLoader({ params, request }: LoaderFunctionArgs): Promise<CatalogData> {
  const page = parsePositiveInt(params.page);
  if (page === null) {
    throw notFound();
  }

  const search = new URL(request.url).searchParams.get('search')?.trim() ?? '';

  try {
    const { info, results } = await fetchCharacters(page, search, request.signal);
    return { page, pages: info.pages, search, characters: results };
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 404) {
      throw error;
    }
    if (page === 1 && search) {
      return { page, pages: 0, search, characters: [] };
    }
    throw notFound();
  }
}
