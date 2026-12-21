import { ApiError, fetchCharacter, fetchCharacters } from './client.ts';

const fetchMock = vi.fn<typeof fetch>();

function requestedUrl() {
  return new URL(String(fetchMock.mock.calls[0]?.[0]));
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchCharacters', () => {
  it('requests a page and returns the parsed list', async () => {
    const body = { info: { count: 0, pages: 1, next: null, prev: null }, results: [] };
    fetchMock.mockResolvedValue(Response.json(body));

    await expect(fetchCharacters(2, 'rick')).resolves.toEqual(body);

    expect(requestedUrl().pathname).toBe('/api/character');
    expect(requestedUrl().searchParams.get('page')).toBe('2');
    expect(requestedUrl().searchParams.get('name')).toBe('rick');
  });

  it.each(['', '   '])('leaves out the name filter for the search "%s"', async (search) => {
    fetchMock.mockResolvedValue(Response.json({}));

    await fetchCharacters(1, search);

    expect(requestedUrl().searchParams.has('name')).toBe(false);
  });

  it('encodes special characters in the search', async () => {
    fetchMock.mockResolvedValue(Response.json({}));

    await fetchCharacters(1, 'rick & morty');

    expect(requestedUrl().searchParams.get('name')).toBe('rick & morty');
  });
});

describe('fetchCharacter', () => {
  it('requests a single character by id', async () => {
    fetchMock.mockResolvedValue(Response.json({ id: 5 }));

    await expect(fetchCharacter(5)).resolves.toEqual({ id: 5 });

    expect(requestedUrl().pathname).toBe('/api/character/5');
  });

  it.each([404, 500])('throws an ApiError carrying the status %i', async (status) => {
    fetchMock.mockResolvedValue(new Response(null, { status }));

    const error: unknown = await fetchCharacter(5).catch((error_: unknown) => error_);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status });
  });
});

describe('abort signal', () => {
  it.each([
    ['fetchCharacters', (signal: AbortSignal) => fetchCharacters(1, '', signal)],
    ['fetchCharacter', (signal: AbortSignal) => fetchCharacter(5, signal)],
  ])('%s passes the signal to fetch', async (_name, callFetcher) => {
    fetchMock.mockResolvedValue(Response.json({}));
    const { signal } = new AbortController();

    await callFetcher(signal);

    expect(fetchMock.mock.calls[0]?.[1]?.signal).toBe(signal);
  });
});
