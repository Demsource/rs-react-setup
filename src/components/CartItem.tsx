import { removeItem, selectLineTotal, setQuantity } from '../store/cartSlice';
import type { CartItem as CartItemData } from '../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { formatPrice } from '../utils/formatPrice';

interface CartItemProps {
  item: CartItemData;
}

export function CartItem({ item }: CartItemProps) {
  const { id, title, price, quantity } = item;
  const dispatch = useAppDispatch();
  const lineTotal = useAppSelector((state) => selectLineTotal(state, id));

  return (
    <article>
      <h3>{title}</h3>
      <p>Price: {formatPrice(price)}</p>
      {/* Disabled at 1, so only "Remove" can delete an item. */}
      <button
        type="button"
        aria-label={`Decrease quantity: ${title}`}
        disabled={quantity === 1}
        onClick={() => dispatch(setQuantity({ id, quantity: quantity - 1 }))}
      >
        −
      </button>
      <output aria-label={`Quantity: ${title}`}>{quantity}</output>
      <button
        type="button"
        aria-label={`Increase quantity: ${title}`}
        onClick={() => dispatch(setQuantity({ id, quantity: quantity + 1 }))}
      >
        +
      </button>
      <p>Line total: {formatPrice(lineTotal)}</p>
      <button
        type="button"
        aria-label={`Remove: ${title}`}
        onClick={() => dispatch(removeItem(id))}
      >
        Remove
      </button>
    </article>
  );
}
