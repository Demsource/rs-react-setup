import { addItem } from '../store/cartSlice';
import { useAppDispatch } from '../store/hooks';
import type { Product } from '../store/productsSlice';
import { formatPrice } from '../utils/formatPrice';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch();

  return (
    <article>
      {/* Empty alt: the title right below already names the product. */}
      <img src={product.image} alt="" height={160} />
      <h3>{product.title}</h3>
      <p>{formatPrice(product.price)}</p>
      <button
        type="button"
        aria-label={`Add to cart: ${product.title}`}
        onClick={() => dispatch(addItem(product))}
      >
        Add to cart
      </button>
    </article>
  );
}
