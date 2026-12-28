import { act, screen, within } from '@testing-library/react';
import { addItem } from '../store/cartSlice';
import { mug, shirt } from '../test/fakeFetch';
import { renderWithProviders } from '../test/renderWithProviders';
import { Header } from './Header';

const toggle = () => screen.getByRole('button', { name: /^cart summary/iu });
const flyout = () => screen.queryByRole('region', { name: 'Cart summary' });

describe('Header', () => {
  it('shows the item count and updates it when the cart changes', () => {
    const { store } = renderWithProviders(<Header />);
    expect(toggle()).toHaveAccessibleName('Cart summary: 0 items');

    act(() => void store.dispatch(addItem(shirt)));
    expect(toggle()).toHaveAccessibleName('Cart summary: 1 item');

    act(() => void store.dispatch(addItem(shirt)));
    expect(toggle()).toHaveAccessibleName('Cart summary: 2 items');
  });

  it('shows the count and total in the flyout', async () => {
    const { store, user } = renderWithProviders(<Header />);
    act(() => {
      store.dispatch(addItem(shirt));
      store.dispatch(addItem(mug));
    });

    await user.click(toggle());

    const region = within(screen.getByRole('region', { name: 'Cart summary' }));
    expect(region.getByText('2 items')).toBeInTheDocument();
    expect(region.getByText('Total: $15.50')).toBeInTheDocument();
  });

  it('opens and closes the flyout with the keyboard', async () => {
    const { user } = renderWithProviders(<Header />);
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(flyout()).not.toBeInTheDocument();

    // Tab past the two links to reach the button.
    await user.tab();
    await user.tab();
    await user.tab();
    await user.keyboard('{Enter}');
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    expect(flyout()).toBeInTheDocument();

    await user.keyboard(' ');
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(flyout()).not.toBeInTheDocument();
  });
});
