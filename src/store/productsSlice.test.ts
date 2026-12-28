import {
  fetchProducts,
  PRODUCTS_URL,
  selectProducts,
  selectProductsError,
  selectProductsStatus,
} from './productsSlice';
import { makeStore, type AppStore } from './store';

const shirt = { id: 1, title: 'Shirt', price: 10, image: 'shirt.png' };

const okResponse = (body: unknown = [shirt]) => Response.json(body);
const mockFetch = () => vi.spyOn(globalThis, 'fetch');

// A response that stays unfinished until the test resolves it.
function pendingResponse() {
  let resolve!: (response: Response) => void;
  const promise = new Promise<Response>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

function readProducts(store: AppStore) {
  const state = store.getState();
  return {
    items: selectProducts(state),
    status: selectProductsStatus(state),
    error: selectProductsError(state),
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('fetchProducts results', () => {
  it('starts idle and empty', () => {
    expect(readProducts(makeStore())).toEqual({ items: [], status: 'idle', error: null });
  });

  it('requests the products URL and stores the products', async () => {
    const fetchMock = mockFetch().mockResolvedValueOnce(okResponse());
    const store = makeStore();

    await store.dispatch(fetchProducts());

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(PRODUCTS_URL);
    expect(PRODUCTS_URL).toBe('https://fakestoreapi.com/products');
    expect(readProducts(store)).toEqual({ items: [shirt], status: 'succeeded', error: null });
  });

  it('keeps only the fields the app uses', async () => {
    mockFetch().mockResolvedValueOnce(okResponse([{ ...shirt, category: 'clothes' }]));
    const store = makeStore();

    await store.dispatch(fetchProducts());

    expect(readProducts(store).items).toEqual([shirt]);
  });
});

describe('fetchProducts failures', () => {
  it('fails on a 500 response', async () => {
    mockFetch().mockResolvedValueOnce(new Response(null, { status: 500 }));
    const store = makeStore();

    await store.dispatch(fetchProducts());

    expect(readProducts(store)).toEqual({
      items: [],
      status: 'failed',
      error: 'Request failed with status 500',
    });
  });

  it('fails on a network error', async () => {
    mockFetch().mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const store = makeStore();

    await store.dispatch(fetchProducts());

    expect(readProducts(store)).toEqual({ items: [], status: 'failed', error: 'Failed to fetch' });
  });

  it.each([{ message: 'not a list' }, [{ id: 'wrong type' }], [null]])(
    'fails when the data has the wrong shape: %j',
    async (body) => {
      mockFetch().mockResolvedValueOnce(okResponse(body));
      const store = makeStore();

      await store.dispatch(fetchProducts());

      expect(readProducts(store)).toEqual({
        items: [],
        status: 'failed',
        error: 'Unexpected response from the products API',
      });
    },
  );
});

describe('fetchProducts repeat requests', () => {
  it('sends no second request while loading', async () => {
    const pending = pendingResponse();
    const fetchMock = mockFetch().mockReturnValueOnce(pending.promise);
    const store = makeStore();

    const firstRequest = store.dispatch(fetchProducts());
    expect(readProducts(store).status).toBe('loading');

    await store.dispatch(fetchProducts());
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(readProducts(store).status).toBe('loading');

    pending.resolve(okResponse());
    await firstRequest;
    expect(readProducts(store).status).toBe('succeeded');
  });

  it('sends no second request after success', async () => {
    const fetchMock = mockFetch().mockResolvedValueOnce(okResponse());
    const store = makeStore();
    await store.dispatch(fetchProducts());
    const before = store.getState();

    await store.dispatch(fetchProducts());

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(store.getState()).toBe(before);
  });

  it('clears the old error as soon as a retry starts, then succeeds', async () => {
    const pending = pendingResponse();
    const fetchMock = mockFetch()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockReturnValueOnce(pending.promise);
    const store = makeStore();
    await store.dispatch(fetchProducts());
    expect(readProducts(store).error).toBe('Failed to fetch');

    const retry = store.dispatch(fetchProducts());
    expect(readProducts(store)).toEqual({ items: [], status: 'loading', error: null });

    pending.resolve(okResponse());
    await retry;
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(readProducts(store)).toEqual({ items: [shirt], status: 'succeeded', error: null });
  });
});
