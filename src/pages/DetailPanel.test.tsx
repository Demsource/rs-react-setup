import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '../router.tsx';
import { character, characterList } from '../test/characterList.ts';

const fetchDetail = vi.fn<(id: string) => Promise<Response>>();
const fetchList = vi.fn<() => Promise<Response>>();

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return router;
}

async function findPanel() {
  return within(await screen.findByRole('complementary', { name: 'Character details' }));
}

beforeEach(() => {
  fetchList.mockReset().mockImplementation(() => Promise.resolve(Response.json(characterList())));
  fetchDetail
    .mockReset()
    .mockImplementation((id) => Promise.resolve(Response.json(character(Number(id), `No. ${id}`))));
  vi.stubGlobal('fetch', (input: string) => {
    const id = /\/character\/(.+)$/u.exec(input)?.[1];
    return id ? fetchDetail(id) : fetchList();
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('detail panel', () => {
  it('opens a character beside the list without refetching the list', async () => {
    const router = renderAt('/2?search=rick');
    const link = await screen.findByRole('link', { name: 'Rick Sanchez' });
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();

    await userEvent.click(link);

    const panel = await findPanel();
    expect(await panel.findByRole('heading', { name: 'No. 1' })).toBeInTheDocument();
    expect(panel.getByText('Citadel of Ricks')).toBeInTheDocument();
    expect(link).toBeInTheDocument();
    expect(router.state.location).toMatchObject({ pathname: '/2/1', search: '?search=rick' });
    expect(fetchList).toHaveBeenCalledTimes(1);
  });

  it('shows a loading message for each newly opened character', async () => {
    const router = renderAt('/1/1');
    const panel = await findPanel();
    await panel.findByRole('heading', { name: 'No. 1' });
    const responders: ((response: Response) => void)[] = [];
    fetchDetail.mockReturnValue(
      new Promise((resolve) => {
        responders.push(resolve);
      }),
    );

    await act(() => router.navigate('/1/2'));

    expect(panel.getByText('Loading character…')).toBeInTheDocument();
    expect(panel.queryByRole('heading', { name: 'No. 1' })).not.toBeInTheDocument();

    responders[0]?.(Response.json(character(2, 'Morty Smith')));

    expect(await panel.findByRole('heading', { name: 'Morty Smith' })).toBeInTheDocument();
  });

  it('closes the panel and keeps the page and search', async () => {
    const router = renderAt('/2/1?search=rick');

    await userEvent.click((await findPanel()).getByRole('link', { name: 'Close' }));

    await waitFor(() => expect(screen.queryByRole('complementary')).not.toBeInTheDocument());
    expect(router.state.location).toMatchObject({ pathname: '/2', search: '?search=rick' });
    expect(screen.getByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
  });
});

describe('detail errors', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('rejects a bad id without calling the API', async () => {
    renderAt('/1/abc');

    expect(await (await findPanel()).findByText('Character not found.')).toBeInTheDocument();
    expect(fetchDetail).not.toHaveBeenCalled();
    expect(screen.getByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
  });

  it('shows "Character not found" for an unknown id and can be closed', async () => {
    fetchDetail.mockResolvedValue(new Response(null, { status: 404 }));
    const router = renderAt('/1/999999');

    expect(await screen.findByText('Character not found.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Close' }));

    await waitFor(() => expect(screen.queryByRole('complementary')).not.toBeInTheDocument());
    expect(router.state.location.pathname).toBe('/1');
  });

  it('keeps the list on a failure and recovers on retry', async () => {
    fetchDetail.mockResolvedValueOnce(new Response(null, { status: 500 }));
    renderAt('/1/1');

    expect(await screen.findByText('The character could not be loaded.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: 'No. 1' })).toBeInTheDocument();
  });
});
