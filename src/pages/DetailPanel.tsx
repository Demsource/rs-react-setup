import { Suspense } from 'react';
import { Await, useLoaderData, useParams } from 'react-router';
import { CharacterDetails } from '../components/CharacterDetails.tsx';
import { CloseLink } from '../components/CloseLink.tsx';
import type { detailLoader } from './detailLoader.ts';

export function DetailPanel() {
  const { id } = useParams();
  const { character } = useLoaderData<typeof detailLoader>();

  return (
    <aside className="catalog-detail" aria-label="Character details">
      <CloseLink />
      <Suspense key={id} fallback={<p>Loading character…</p>}>
        <Await resolve={character}>{(loaded) => <CharacterDetails character={loaded} />}</Await>
      </Suspense>
    </aside>
  );
}
