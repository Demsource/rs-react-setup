import { CartItem } from '../components/CartItem';
import { selectCartItems, selectCartTotal } from '../store/cartSlice';
import { useAppSelector } from '../store/hooks';
import { formatPrice } from '../utils/formatPrice';

export function CartPage() {
  const items = useAppSelector(selectCartItems);
  const total = useAppSelector(selectCartTotal);

  return (
    <>
      <h2>Cart</h2>
      {items.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <ul>
            {items.map((item) => (
              <li key={item.id}>
                <CartItem item={item} />
              </li>
            ))}
          </ul>
          <p>Cart total: {formatPrice(total)}</p>
        </>
      )}
    </>
  );
}
