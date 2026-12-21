import { Link, NavLink, Outlet, ScrollRestoration, useMatch, useNavigation } from 'react-router';
import { parsePositiveInt } from '../utils/parsePositiveInt.ts';

export function RootLayout() {
  const navigation = useNavigation();
  const match = useMatch('/:page/:id?');
  const isCatalog = parsePositiveInt(match?.params.page) !== null;

  return (
    <>
      <header>
        <nav aria-label="Main">
          <Link
            to="/1"
            className={isCatalog ? 'active' : undefined}
            aria-current={isCatalog ? 'page' : undefined}
          >
            Catalog
          </Link>{' '}
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <output>{navigation.state === 'loading' && 'Loading…'}</output>
      <main>
        <Outlet />
      </main>
      <ScrollRestoration />
    </>
  );
}
