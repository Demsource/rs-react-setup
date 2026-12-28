import { useEffect } from 'react';
import { ErrorMessage } from '../components/ErrorMessage';
import { ProductList } from '../components/ProductList';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchProducts, selectProducts, selectProductsStatus } from '../store/productsSlice';

export function ProductsPage() {
  const dispatch = useAppDispatch();
  const products = useAppSelector(selectProducts);
  const status = useAppSelector(selectProductsStatus);

  // The thunk's condition skips this when products are already loaded or loading.
  useEffect(() => {
    void dispatch(fetchProducts());
  }, [dispatch]);

  return (
    <>
      <h2>Products</h2>
      {(status === 'idle' || status === 'loading') && <output>Loading products…</output>}
      {status === 'failed' && (
        <ErrorMessage
          message="We couldn't load the products."
          onRetry={() => void dispatch(fetchProducts())}
        />
      )}
      {status === 'succeeded' && <ProductList products={products} />}
    </>
  );
}
