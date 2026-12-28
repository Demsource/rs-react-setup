import { selectCartItems, type CartItem } from './cartSlice';
import { makeStore } from './store';

export const CART_STORAGE_KEY = 'mini-shop-cart';

// Accepts only what the cart slice itself could have stored.
function isCartItem(value: unknown): value is CartItem {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'number' &&
    'title' in value &&
    typeof value.title === 'string' &&
    'price' in value &&
    typeof value.price === 'number' &&
    'quantity' in value &&
    typeof value.quantity === 'number' &&
    Number.isInteger(value.quantity) &&
    value.quantity >= 1
  );
}

function isCartItemList(value: unknown): value is CartItem[] {
  return Array.isArray(value) && value.every((item) => isCartItem(item));
}

function loadCartItems(): CartItem[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '[]');
    return isCartItemList(data) ? data : [];
  } catch {
    // Broken JSON or blocked storage: start with an empty cart.
    return [];
  }
}

function saveCartItems(items: CartItem[]) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Full or blocked storage: the shop keeps working, the cart just isn't saved.
  }
}

// The app's store: starts with the saved cart and saves every later cart change.
export function makePersistedStore() {
  const store = makeStore({ cart: { items: loadCartItems() } });
  let savedItems = selectCartItems(store.getState());

  store.subscribe(() => {
    const items = selectCartItems(store.getState());
    // subscribe runs after every action; the array is a new object only when the cart changed.
    if (items === savedItems) return;
    savedItems = items;
    saveCartItems(items);
  });

  return store;
}
