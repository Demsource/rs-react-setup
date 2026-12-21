import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { RootError } from './RootError.tsx';
import { RootLayout } from './RootLayout.tsx';

function Broken(): never {
  throw new Error('secret details');
}

describe('RootError', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('replaces the layout when a route crashes while rendering', () => {
    const router = createMemoryRouter([
      {
        path: '/',
        element: <RootLayout />,
        errorElement: <RootError />,
        children: [{ index: true, element: <Broken /> }],
      },
    ]);
    render(<RouterProvider router={router} />);

    expect(screen.getByRole('alert')).toHaveTextContent('An unexpected error occurred.');
    expect(screen.getByRole('link', { name: 'Back to the catalog' })).toHaveAttribute('href', '/');
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('shows the status of a thrown response', async () => {
    const router = createMemoryRouter([
      {
        path: '/',
        element: <RootLayout />,
        errorElement: <RootError />,
        loader: () => {
          throw new Response(null, { status: 503, statusText: 'Service Unavailable' });
        },
      },
    ]);
    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('alert')).toHaveTextContent('503 Service Unavailable');
  });
});
