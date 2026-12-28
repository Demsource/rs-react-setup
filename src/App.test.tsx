import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { App } from './App';

function renderApp() {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
}

describe('App', () => {
  it('renders the shop heading', () => {
    renderApp();
    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
  });

  it('switches between pages and keeps the header', async () => {
    const user = userEvent.setup();
    renderApp();
    expect(screen.getByRole('heading', { name: 'Products' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Cart' }));

    expect(screen.getByRole('heading', { name: 'Cart' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Products' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /mini-shop/iu })).toBeInTheDocument();
  });
});
