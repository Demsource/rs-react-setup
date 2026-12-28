import { selectCartTotal } from '../store/cartSlice';
import { useAppSelector } from '../store/hooks';
import { formatPrice } from '../utils/formatPrice';
import { CartCount } from './CartCount';

export function CartFlyout() {
  const total = useAppSelector(selectCartTotal);

  return (
    <section aria-label="Cart summary">
      <p>
        In your cart: <CartCount />
      </p>
      <p>Total: {formatPrice(total)}</p>
    </section>
  );
}
