import { mockFetch, mug, okResponse, shirt } from '../test/fakeFetch';
import { addItem, removeItem, selectCartItems, setQuantity } from './cartSlice';
import { CART_STORAGE_KEY, makePersistedStore } from './cartStorage';
import { fetchProducts, selectProductsStatus } from './productsSlice';
import { makeStore } from './store';

const savedShirt = { id: 1, title: 'Shirt', price: 10, quantity: 1 };

const loadedItems = () => selectCartItems(makePersistedStore().getState());

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('saving the cart', () => {
  it('restores the saved cart in a second store, as after a reload', () => {
    const firstStore = makePersistedStore();
    firstStore.dispatch(addItem(shirt));
    firstStore.dispatch(addItem(mug));
    firstStore.dispatch(setQuantity({ id: mug.id, quantity: 3 }));

    expect(loadedItems()).toEqual([
      savedShirt,
      { id: mug.id, title: mug.title, price: mug.price, quantity: 3 },
    ]);
  });

  it('stays empty after a reload when the last item was removed', () => {
    const store = makePersistedStore();
    store.dispatch(addItem(shirt));
    store.dispatch(removeItem(shirt.id));
    expect(loadedItems()).toEqual([]);
  });

  it('saves only when the cart changes, not on a product fetch', async () => {
    mockFetch().mockResolvedValueOnce(okResponse());
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const store = makePersistedStore();

    await store.dispatch(fetchProducts());
    expect(selectProductsStatus(store.getState())).toBe('succeeded');
    expect(setItem).not.toHaveBeenCalled();

    store.dispatch(addItem(shirt));
    expect(setItem).toHaveBeenCalledTimes(1);
  });

  it('leaves storage alone in a plain makeStore()', () => {
    makeStore().dispatch(addItem(shirt));
    expect(localStorage).toHaveLength(0);
  });
});

describe('bad data and failing storage', () => {
  it('loads a valid saved cart', () => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([savedShirt]));
    expect(loadedItems()).toEqual([savedShirt]);
  });

  it('starts empty when the JSON is broken', () => {
    localStorage.setItem(CART_STORAGE_KEY, '[{"id": 1,');
    expect(loadedItems()).toEqual([]);
  });

  it.each([
    null,
    { items: [savedShirt] },
    [null],
    [{ ...savedShirt, price: '10' }],
    [{ ...savedShirt, quantity: 0 }],
    [{ ...savedShirt, quantity: -1 }],
    [{ ...savedShirt, quantity: 1.5 }],
  ])('starts empty when the shape is wrong: %j', (value) => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(value));
    expect(loadedItems()).toEqual([]);
  });

  it('starts empty when reading throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage is blocked');
    });
    expect(loadedItems()).toEqual([]);
  });

  it('keeps the cart working when writing throws', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage is full');
    });
    const store = makePersistedStore();

    store.dispatch(addItem(shirt));

    expect(setItem).toHaveBeenCalled();
    expect(selectCartItems(store.getState())).toEqual([savedShirt]);
  });
});
