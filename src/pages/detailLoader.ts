import type { LoaderFunctionArgs } from 'react-router';
import { fetchCharacter } from '../api/client.ts';
import { notFound } from '../utils/notFound.ts';
import { parsePositiveInt } from '../utils/parsePositiveInt.ts';

export function detailLoader({ params, request }: LoaderFunctionArgs) {
  const id = parsePositiveInt(params.id);
  if (id === null) {
    throw notFound();
  }

  const character = fetchCharacter(id, request.signal);
  character.catch(() => {});
  return { character };
}
