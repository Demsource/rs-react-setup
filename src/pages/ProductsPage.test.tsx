import { screen } from '@testing-library/react';
import { selectCartItems } from '../store/cartSlice';
import { mockFetch, mug, okResponse, pendingResponse, shirt } from '../test/fakeFetch';
import { renderWithProviders } from '../test/renderWithProviders';
import { ProductsPage } from './ProductsPage';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ProductsPage', () => {
  it('shows a loading message until the products arrive', async () => {
    const pending = pendingResponse();
    mockFetch().mockReturnValueOnce(pending.promise);
    renderWithProviders(<ProductsPage />);
    expect(screen.getByRole('status')).toHaveTextContent(/loading/iu);

    pending.resolve(okResponse([shirt, mug]));

    expect(await screen.findByRole('heading', { name: 'Shirt' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Mug' })).toBeInTheDocument();
    expect(screen.getByText('$5.50')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows an error, then the products after "Try again"', async () => {
    mockFetch()
      .mockResolvedValueOnce(new Response(null, { status: 500 }))
      .mockResolvedValueOnce(okResponse());
    const { user } = renderWithProviders(<ProductsPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load the products.");

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: 'Shirt' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('adds the chosen product to the cart', async () => {
    mockFetch().mockResolvedValueOnce(okResponse([shirt, mug]));
    const { store, user } = renderWithProviders(<ProductsPage />);

    await user.click(await screen.findByRole('button', { name: 'Add to cart: Mug' }));

    expect(selectCartItems(store.getState())).toEqual([
      { id: mug.id, title: mug.title, price: mug.price, quantity: 1 },
    ]);
  });
});
