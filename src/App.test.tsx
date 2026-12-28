import { screen } from '@testing-library/react';
import { App } from './App';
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
});
