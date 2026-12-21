import { render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './router.tsx';

describe('router', () => {
  it('renders the catalog inside the shared layout at /', () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/'] });
    render(<RouterProvider router={router} />);

    const main = within(screen.getByRole('main'));
    expect(main.getByRole('heading', { name: 'Character Catalog' })).toBeInTheDocument();

    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    expect(nav.getByRole('link', { name: 'Catalog' })).toHaveAttribute('aria-current', 'page');
    expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
  });
});
