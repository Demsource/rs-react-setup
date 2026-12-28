import { useState } from 'react';
import { NavLink } from 'react-router';
import { CartCount } from './CartCount';
import { CartFlyout } from './CartFlyout';
import { ThemeSwitch } from './ThemeSwitch';

export function Header() {
  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false);

  return (
    <header>
      <h1>Mini-shop</h1>
      <nav aria-label="Main">
        <NavLink to="/" end>
          Products
        </NavLink>{' '}
        <NavLink to="/cart">Cart</NavLink>
      </nav>
      <button
        type="button"
        aria-expanded={isFlyoutOpen}
        onClick={() => setIsFlyoutOpen((isOpen) => !isOpen)}
      >
        Cart summary: <CartCount />
      </button>
      <ThemeSwitch />
      {isFlyoutOpen && <CartFlyout />}
    </header>
  );
}
