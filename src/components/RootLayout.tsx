import { NavLink, Outlet } from 'react-router';

export function RootLayout() {
  return (
    <>
      <header>
        <nav aria-label="Main">
          <NavLink to="/" end>
            Catalog
          </NavLink>{' '}
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
