import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '../router.tsx';
import { characterList } from '../test/characterList.ts';

const fetchMock = vi.fn<typeof fetch>();

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return router;
}

function respondWithRequestedPage() {
  fetchMock.mockImplementation((input) => {
    const page = new URL(String(input)).searchParams.get('page');
    return Promise.resolve(Response.json(characterList(`Character of page ${page}`)));
  });
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('catalog pagination', () => {
  it('redirects / to /1', async () => {
    respondWithRequestedPage();
    const router = renderAt('/');

    expect(await screen.findByText('Page 1 of 3')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/1');
    expect(screen.queryByRole('link', { name: 'Previous' })).not.toBeInTheDocument();
  });

  it('moves between pages and keeps the search', async () => {
    respondWithRequestedPage();
    const router = renderAt('/2?search=rick');

    await userEvent.click(await screen.findByRole('link', { name: 'Next' }));

    expect(await screen.findByRole('heading', { name: 'Character of page 3' })).toBeInTheDocument();
    expect(router.state.location).toMatchObject({ pathname: '/3', search: '?search=rick' });
    expect(screen.queryByRole('link', { name: 'Next' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Previous' })).toHaveAttribute(
      'href',
      '/2?search=rick',
    );
    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    expect(nav.getByRole('link', { name: 'Catalog' })).toHaveAttribute('aria-current', 'page');
  });

  it('keeps the old page visible with a pending indicator', async () => {
    respondWithRequestedPage();
    renderAt('/1');
    const next = await screen.findByRole('link', { name: 'Next' });
    const responders: ((response: Response) => void)[] = [];
    fetchMock.mockReturnValue(
      new Promise((resolve) => {
        responders.push(resolve);
      }),
    );

    await userEvent.click(next);

    expect(await screen.findByText('Loading…')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Character of page 1' })).toBeInTheDocument();

    responders[0]?.(Response.json(characterList('Loaded')));

    expect(await screen.findByRole('heading', { name: 'Loaded' })).toBeInTheDocument();
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
  });
});

describe('catalog states', () => {
  it('shows the header and a fallback on first load', () => {
    fetchMock.mockReturnValue(new Promise(() => {}));
    renderAt('/1');

    expect(screen.getByText('Loading characters…')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
  });

  it('shows "No results" when page 1 of a search is empty', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 404 }));
    renderAt('/1?search=zzz');

    expect(await screen.findByText('No results for “zzz”.')).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
  });

  it.each(['/99', '/5?search=zzz'])('shows the 404 page past the last page at %s', async (path) => {
    fetchMock.mockResolvedValue(new Response(null, { status: 404 }));
    renderAt(path);

    expect(await screen.findByRole('heading', { name: /page not found/iu })).toBeInTheDocument();
  });

  it.each(['/abc', '/0', '/1.5'])('rejects %s without calling the API', async (path) => {
    renderAt(path);

    expect(await screen.findByRole('heading', { name: /page not found/iu })).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('keeps the header on a failure and recovers on retry', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
    renderAt('/1');

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();

    respondWithRequestedPage();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: 'Character of page 1' })).toBeInTheDocument();
  });
});

describe('catalog search', () => {
  it('searches from page 3 and lands on page 1', async () => {
    respondWithRequestedPage();
    const router = renderAt('/3');

    await userEvent.type(await screen.findByLabelText('Search by name'), ' rick & morty ');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('Page 1 of 3')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/1');
    expect(new URLSearchParams(router.state.location.search).get('search')).toBe('rick & morty');
  });

  it('goes to plain /1 when the search is cleared', async () => {
    respondWithRequestedPage();
    const router = renderAt('/2?search=rick');

    const input = await screen.findByLabelText('Search by name');
    expect(input).toHaveValue('rick');
    await userEvent.clear(input);
    await userEvent.type(input, '{Enter}');

    expect(await screen.findByText('Page 1 of 3')).toBeInTheDocument();
    expect(router.state.location).toMatchObject({ pathname: '/1', search: '' });
  });
});

describe('search input', () => {
  it('restores the input when going back to an earlier search', async () => {
    respondWithRequestedPage();
    const router = renderAt('/1?search=rick');

    const input = await screen.findByLabelText('Search by name');
    await userEvent.clear(input);
    await userEvent.type(input, 'morty{Enter}');
    await waitFor(() => expect(router.state.location.search).toBe('?search=morty'));

    await act(() => router.navigate(-1));

    await waitFor(() => expect(input).toHaveValue('rick'));
    expect(router.state.location.search).toBe('?search=rick');
  });

  it('drops an unsubmitted draft when the page changes', async () => {
    respondWithRequestedPage();
    renderAt('/1?search=rick');

    const input = await screen.findByLabelText('Search by name');
    await userEvent.type(input, ' draft');
    await userEvent.click(screen.getByRole('link', { name: 'Next' }));

    expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument();
    expect(input).toHaveValue('rick');
  });

  it('keeps the search bar when there are no results', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 404 }));
    renderAt('/1?search=zzz');

    expect(await screen.findByLabelText('Search by name')).toHaveValue('zzz');
  });
});
