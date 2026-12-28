import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { makeStore } from '../store/store';
import { ThemeProvider } from '../theme/ThemeProvider';

// Renders with a router and a new store, so no test sees another test's state.
// Pass your own store to start with something already in it.
export function renderWithProviders(ui: ReactElement, store = makeStore(), path = '/') {
  const user = userEvent.setup();
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <ThemeProvider>{ui}</ThemeProvider>
      </MemoryRouter>
    </Provider>,
  );
  return { store, user };
}
