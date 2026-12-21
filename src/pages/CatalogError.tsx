import { isRouteErrorResponse, useRevalidator, useRouteError } from 'react-router';
import { NotFoundPage } from './NotFoundPage.tsx';

export function CatalogError() {
  const error = useRouteError();
  const { revalidate, state } = useRevalidator();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFoundPage />;
  }

  return (
    <>
      <h1>Something went wrong</h1>
      <p role="alert">The characters could not be loaded.</p>
      <button type="button" disabled={state === 'loading'} onClick={() => void revalidate()}>
        Try again
      </button>
    </>
  );
}
