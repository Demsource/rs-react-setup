import { configureStore } from '@reduxjs/toolkit';
import { cartReducer } from './cartSlice';
import { productsReducer } from './productsSlice';

// The app calls this once; each test calls it to get its own clean store.
export function makeStore() {
  return configureStore({
    reducer: { cart: cartReducer, products: productsReducer },
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
