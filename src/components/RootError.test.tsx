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
    expect(screen.getByRole('link', { name: 'Back to the catalog' })).toHaveAttribute('href', '/1');
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it.each([
    ['Service Unavailable', '503 Service Unavailable'],
    ['', '503 Request failed'],
  ])('shows the status of a thrown response with statusText "%s"', async (statusText, expected) => {
    const router = createMemoryRouter([
      {
        path: '/',
        element: <RootLayout />,
        errorElement: <RootError />,
        loader: () => {
          throw new Response(null, { status: 503, statusText });
        },
      },
    ]);
    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('alert')).toHaveTextContent(expected);
  });
});
