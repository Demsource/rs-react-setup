import {
  addItem,
  removeItem,
  selectCartItems,
  selectCartTotal,
  selectItemCount,
  selectLineTotal,
  setQuantity,
} from './cartSlice';
import { makeStore } from './store';

const shirt = { id: 1, title: 'Shirt', price: 0.1 };
const mug = { id: 2, title: 'Mug', price: 0.2 };

function storeWithShirtAndMug() {
  const store = makeStore();
  store.dispatch(addItem(shirt));
  store.dispatch(addItem(mug));
  return store;
}

describe('cart actions', () => {
  it('starts empty', () => {
    expect(selectCartItems(makeStore().getState())).toEqual([]);
  });

  it('adds a new product with quantity 1', () => {
    const store = makeStore();
    store.dispatch(addItem(shirt));
    expect(selectCartItems(store.getState())).toEqual([{ ...shirt, quantity: 1 }]);
  });

  it('increases the quantity when the product is already in the cart', () => {
    const store = makeStore();
    store.dispatch(addItem(shirt));
    store.dispatch(addItem(shirt));
    expect(selectCartItems(store.getState())).toEqual([{ ...shirt, quantity: 2 }]);
  });

  it('removes only the chosen item', () => {
    const store = storeWithShirtAndMug();
    store.dispatch(removeItem(shirt.id));
    expect(selectCartItems(store.getState())).toEqual([{ ...mug, quantity: 1 }]);
  });

  it('changes the quantity of only the chosen item', () => {
    const store = storeWithShirtAndMug();
    store.dispatch(setQuantity({ id: shirt.id, quantity: 5 }));
    expect(selectCartItems(store.getState())).toEqual([
      { ...shirt, quantity: 5 },
      { ...mug, quantity: 1 },
    ]);
  });
});

describe('cart quantity and id edge cases', () => {
  it.each([0, -1])('removes the item when the quantity is %d', (quantity) => {
    const store = storeWithShirtAndMug();
    store.dispatch(setQuantity({ id: shirt.id, quantity }));
    expect(selectCartItems(store.getState())).toEqual([{ ...mug, quantity: 1 }]);
  });

  it.each([1.5, Number.NaN])('ignores the invalid quantity %d', (quantity) => {
    const store = storeWithShirtAndMug();
    const before = selectCartItems(store.getState());
    store.dispatch(setQuantity({ id: shirt.id, quantity }));
    expect(selectCartItems(store.getState())).toEqual(before);
  });

  it('ignores an id that is not in the cart', () => {
    const store = storeWithShirtAndMug();
    const before = selectCartItems(store.getState());
    store.dispatch(setQuantity({ id: 99, quantity: 3 }));
    store.dispatch(removeItem(99));
    expect(selectCartItems(store.getState())).toEqual(before);
  });
});

describe('cart selectors', () => {
  it('returns zero for an empty cart', () => {
    const state = makeStore().getState();
    expect(selectItemCount(state)).toBe(0);
    expect(selectCartTotal(state)).toBe(0);
  });

  it('counts every unit, not just different products', () => {
    const store = storeWithShirtAndMug();
    store.dispatch(setQuantity({ id: shirt.id, quantity: 3 }));
    expect(selectItemCount(store.getState())).toBe(4);
  });

  it('calculates an exact line total', () => {
    const store = storeWithShirtAndMug();
    store.dispatch(setQuantity({ id: shirt.id, quantity: 3 }));
    expect(selectLineTotal(store.getState(), shirt.id)).toBe(0.3);
  });

  it('returns a line total of zero for an unknown id', () => {
    expect(selectLineTotal(makeStore().getState(), 99)).toBe(0);
  });

  it('calculates an exact cart total for decimal prices', () => {
    expect(selectCartTotal(storeWithShirtAndMug().getState())).toBe(0.3);
  });
});
