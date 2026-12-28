import { NavLink } from 'react-router';

export function Header() {
  return (
    <header>
      <h1>Mini-shop</h1>
      <nav aria-label="Main">
        <NavLink to="/" end>
          Products
        </NavLink>{' '}
        <NavLink to="/cart">Cart</NavLink>
      </nav>
    </header>
  );
}
