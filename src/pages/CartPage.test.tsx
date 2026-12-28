import { screen } from '@testing-library/react';
import { addItem } from '../store/cartSlice';
import { makeStore } from '../store/store';
import { mug, shirt } from '../test/fakeFetch';
import { renderWithProviders } from '../test/renderWithProviders';
import { CartPage } from './CartPage';

// Shirt costs $10.00 and Mug costs $5.50.
function renderCartWithShirtAndMug() {
  const store = makeStore();
  store.dispatch(addItem(shirt));
  store.dispatch(addItem(mug));
  return renderWithProviders(<CartPage />, store);
}

const button = (name: string) => screen.getByRole('button', { name });
const quantityOf = (title: string) => screen.getByRole('status', { name: `Quantity: ${title}` });

describe('CartPage', () => {
  it('shows a message when the cart is empty', () => {
    renderWithProviders(<CartPage />);
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
    expect(screen.queryByText(/cart total/iu)).not.toBeInTheDocument();
  });

  it('shows each item and the cart total', () => {
    renderCartWithShirtAndMug();
    expect(screen.getByRole('heading', { name: 'Shirt' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Mug' })).toBeInTheDocument();
    expect(screen.getByText('Price: $5.50')).toBeInTheDocument();
    expect(screen.getByText('Cart total: $15.50')).toBeInTheDocument();
  });

  it('increases and decreases one item and updates the totals', async () => {
    const { user } = renderCartWithShirtAndMug();

    await user.click(button('Increase quantity: Mug'));
    expect(quantityOf('Mug')).toHaveTextContent('2');
    expect(quantityOf('Shirt')).toHaveTextContent('1');
    expect(screen.getByText('Line total: $11.00')).toBeInTheDocument();
    expect(screen.getByText('Cart total: $21.00')).toBeInTheDocument();

    await user.click(button('Decrease quantity: Mug'));
    expect(quantityOf('Mug')).toHaveTextContent('1');
    expect(screen.getByText('Cart total: $15.50')).toBeInTheDocument();
  });

  it('disables the decrease button only at quantity 1', async () => {
    const { user } = renderCartWithShirtAndMug();
    expect(button('Decrease quantity: Mug')).toBeDisabled();

    await user.click(button('Increase quantity: Mug'));

    expect(button('Decrease quantity: Mug')).toBeEnabled();
    expect(button('Decrease quantity: Shirt')).toBeDisabled();
  });

  it('removes items until the cart is empty', async () => {
    const { user } = renderCartWithShirtAndMug();

    await user.click(button('Remove: Shirt'));
    expect(screen.queryByRole('heading', { name: 'Shirt' })).not.toBeInTheDocument();
    expect(screen.getByText('Cart total: $5.50')).toBeInTheDocument();

    await user.click(button('Remove: Mug'));
    expect(screen.getByText('Your cart is empty.')).toBeInTheDocument();
  });
});
