import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from './store';

export interface Product {
  id: number;
  title: string;
  price: number;
  image: string;
}

export type ProductsStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface ProductsState {
  items: Product[];
  status: ProductsStatus;
  error: string | null;
}

export const PRODUCTS_URL = 'https://fakestoreapi.com/products';

const initialState: ProductsState = { items: [], status: 'idle', error: null };

function isProduct(value: unknown): value is Product {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'number' &&
    'title' in value &&
    typeof value.title === 'string' &&
    'price' in value &&
    typeof value.price === 'number' &&
    'image' in value &&
    typeof value.image === 'string'
  );
}

function isProductList(value: unknown): value is Product[] {
  return Array.isArray(value) && value.every((item) => isProduct(item));
}

export const fetchProducts = createAsyncThunk.withTypes<{ state: RootState }>()(
  'products/fetchProducts',
  async () => {
    const response = await fetch(PRODUCTS_URL);
    // fetch only rejects on network failures, so a 404 or 500 has to be checked here.
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    // json() returns any; unknown forces the check below before the data can be used.
    const data: unknown = await response.json();
    if (!isProductList(data)) {
      throw new Error('Unexpected response from the products API');
    }
    // Keep only the fields the app uses.
    return data.map(({ id, title, price, image }): Product => ({ id, title, price, image }));
  },
  {
    // Skip the request while one is running or once products are loaded.
    condition: (_arg, { getState }) => {
      const { status } = getState().products;
      return status === 'idle' || status === 'failed';
    },
  },
);

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Unknown error';
      });
  },
});

export const productsReducer = productsSlice.reducer;

export const selectProducts = (state: RootState) => state.products.items;
export const selectProductsStatus = (state: RootState) => state.products.status;
export const selectProductsError = (state: RootState) => state.products.error;
