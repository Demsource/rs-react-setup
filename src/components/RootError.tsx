import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

export function RootError() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText || 'Request failed'}`
    : 'An unexpected error occurred.';

  return (
    <main>
      <h1>Something went wrong</h1>
      <p role="alert">{message}</p>
      <Link to="/1">Back to the catalog</Link>
    </main>
  );
}
