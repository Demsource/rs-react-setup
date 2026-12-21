import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from './router.tsx';

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
}

describe('router', () => {
  it('renders the catalog inside the shared layout at /', () => {
    renderAt('/');

    const main = within(screen.getByRole('main'));
    expect(main.getByRole('heading', { name: 'Character Catalog' })).toBeInTheDocument();

    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    expect(nav.getByRole('link', { name: 'Catalog' })).toHaveAttribute('aria-current', 'page');
    expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
  });

  it('opens the About page from the nav link', async () => {
    renderAt('/');

    await userEvent.click(screen.getByRole('link', { name: 'About' }));

    expect(await screen.findByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'GitHub profile' })).toHaveAttribute(
      'href',
      'https://github.com/Demsource/',
    );
    expect(screen.getByRole('link', { name: 'RS School React course' })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
  });

  it.each(['/abc', '/1/2/3'])('shows the 404 page inside the layout at %s', async (path) => {
    renderAt(path);

    expect(screen.getByRole('heading', { name: /page not found/iu })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Back to the catalog' }));

    expect(await screen.findByRole('heading', { name: 'Character Catalog' })).toBeInTheDocument();
  });
});
