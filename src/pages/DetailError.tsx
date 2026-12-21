import { isRouteErrorResponse, useRevalidator, useRouteError } from 'react-router';
import { ApiError } from '../api/client.ts';
import { CloseLink } from '../components/CloseLink.tsx';

export function DetailError() {
  const error = useRouteError();
  const { revalidate, state } = useRevalidator();
  const isNotFound =
    (isRouteErrorResponse(error) || error instanceof ApiError) && error.status === 404;

  return (
    <aside className="catalog-detail" aria-label="Character details">
      <CloseLink />
      {isNotFound ? (
        <p role="alert">Character not found.</p>
      ) : (
        <>
          <p role="alert">The character could not be loaded.</p>
          <button type="button" disabled={state === 'loading'} onClick={() => void revalidate()}>
            Try again
          </button>
        </>
      )}
    </aside>
  );
}
