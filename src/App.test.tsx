import { screen, within } from '@testing-library/react';
import { App } from './App';
import { makeStore } from './store/store';
import { mockFetch, okResponse } from './test/fakeFetch';
import { renderWithProviders } from './test/renderWithProviders';

beforeEach(() => {
  mockFetch().mockResolvedValue(okResponse());
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('App', () => {
  it('renders the shop heading and the products', async () => {
    renderWithProviders(<App />);
    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Shirt' })).toBeInTheDocument();
  });

  it('switches between pages and keeps the header', async () => {
    const { user } = renderWithProviders(<App />);
    expect(screen.getByRole('heading', { name: 'Products' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Cart' }));

    expect(screen.getByRole('heading', { name: 'Cart' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Products' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
  });

  it('retries automatically when returning to the products after a failure', async () => {
    const fetchMock = mockFetch().mockRejectedValueOnce(new TypeError('Failed to fetch'));
    const { user } = renderWithProviders(<App />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Cart' }));
    await user.click(screen.getByRole('link', { name: 'Products' }));

    expect(await screen.findByRole('heading', { name: 'Shirt' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('keeps the flyout open with its count and total across navigation', async () => {
    const { user } = renderWithProviders(<App />);
    await user.click(await screen.findByRole('button', { name: 'Add to cart: Shirt' }));
    await user.click(screen.getByRole('button', { name: 'Cart summary: 1 item' }));

    await user.click(screen.getByRole('link', { name: 'Cart' }));

    const flyout = within(screen.getByRole('region', { name: 'Cart summary' }));
    expect(flyout.getByText('1 item')).toBeInTheDocument();
    expect(flyout.getByText('Total: $10.00')).toBeInTheDocument();
  });
});

describe('App addresses', () => {
  it('opens the cart page directly', () => {
    renderWithProviders(<App />, makeStore(), '/cart');
    expect(screen.getByRole('heading', { name: 'Cart' })).toBeInTheDocument();
  });

  it.each(['/unknown', '/cart/unknown'])('redirects %s to the products page', async (path) => {
    renderWithProviders(<App />, makeStore(), path);
    expect(await screen.findByRole('heading', { name: 'Products' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Products' })).toHaveAttribute('aria-current', 'page');
  });
});
