import { selectItemCount } from '../store/cartSlice';
import { useAppSelector } from '../store/hooks';

// Separate from Header, so a cart change re-renders only this text.
export function CartCount() {
  const count = useAppSelector(selectItemCount);

  return <span>{`${count} ${count === 1 ? 'item' : 'items'}`}</span>;
}
