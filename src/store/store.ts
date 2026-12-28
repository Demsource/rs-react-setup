import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { cartReducer } from './cartSlice';
import { productsReducer } from './productsSlice';

const rootReducer = combineReducers({ cart: cartReducer, products: productsReducer });

// Derived from the reducer, not from makeStore, because makeStore's parameter uses it.
export type RootState = ReturnType<typeof rootReducer>;

// Never touches localStorage, so each test that calls it gets its own clean store.
export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
