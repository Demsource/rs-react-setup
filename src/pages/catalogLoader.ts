import type { LoaderFunctionArgs } from 'react-router';
import { ApiError, fetchCharacters } from '../api/client.ts';
import type { Character } from '../api/types.ts';
import { parsePage } from '../utils/parsePage.ts';

export interface CatalogData {
  page: number;
  pages: number;
  search: string;
  characters: Character[];
}

function notFound() {
  return new Response(null, { status: 404, statusText: 'Not Found' });
}

export async function catalogLoader({ params, request }: LoaderFunctionArgs): Promise<CatalogData> {
  const page = parsePage(params.page);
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
