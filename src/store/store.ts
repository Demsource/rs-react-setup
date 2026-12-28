import { configureStore } from '@reduxjs/toolkit';

// Empty for now: the cart slice is added in step 3.
export const store = configureStore({
  reducer: {},
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
