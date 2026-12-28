import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from './store';

export interface CartItem {
  id: number;
  title: string;
  price: number;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
}

const initialState: CartState = { items: [] };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    // Adding a product that is already in the cart increases its quantity.
    addItem(state, action: PayloadAction<Omit<CartItem, 'quantity'>>) {
      const { id, title, price } = action.payload;
      const existing = state.items.find((item) => item.id === id);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({ id, title, price, quantity: 1 });
      }
    },
    // An unknown id changes nothing, so the items array keeps its reference.
    removeItem(state, action: PayloadAction<number>) {
      const index = state.items.findIndex((item) => item.id === action.payload);
      if (index !== -1) state.items.splice(index, 1);
    },
    // Zero or less removes the item. Unknown ids and non-whole numbers are ignored.
    setQuantity(state, action: PayloadAction<{ id: number; quantity: number }>) {
      const { id, quantity } = action.payload;
      const existing = state.items.find((item) => item.id === id);
      if (!existing || !Number.isInteger(quantity)) return;
      if (quantity <= 0) {
        state.items = state.items.filter((item) => item.id !== id);
      } else {
        existing.quantity = quantity;
      }
    },
  },
});

export const { addItem, removeItem, setQuantity } = cartSlice.actions;
export const cartReducer = cartSlice.reducer;

// Totals are added up in whole cents, because 0.1 + 0.2 !== 0.3 in JavaScript.
const lineCents = (item: CartItem) => Math.round(item.price * 100) * item.quantity;

export const selectCartItems = (state: RootState) => state.cart.items;

export const selectItemCount = (state: RootState) =>
  state.cart.items.reduce((count, item) => count + item.quantity, 0);

export const selectLineTotal = (state: RootState, id: number) => {
  const item = state.cart.items.find((cartItem) => cartItem.id === id);
  return item ? lineCents(item) / 100 : 0;
};

export const selectCartTotal = (state: RootState) =>
  state.cart.items.reduce((cents, item) => cents + lineCents(item), 0) / 100;
