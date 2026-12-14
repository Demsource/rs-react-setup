import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import {
  deferred,
  forecastBody,
  geocodingBody,
  jsonResponse,
  mockFetch,
  mockWeatherApi,
} from './test/fetchMock';

function setup() {
  const user = userEvent.setup();
  const { unmount } = render(<App />);
  async function search(city: string) {
    const input = screen.getByLabelText('City');
    await user.clear(input);
    await user.type(input, `${city}{Enter}`);
  }
  return { user, search, unmount };
}

describe('search', () => {
  it('shows a hint before the first search', () => {
    render(<App />);
    expect(screen.getByText('Search for a city to see its weather.')).toBeInTheDocument();
  });

  it('shows loading, then the weather for the city', async () => {
    const forecast = deferred<Response>();
    mockFetch((url) =>
      url.hostname.startsWith('geocoding')
        ? Promise.resolve(jsonResponse(geocodingBody('London')))
        : forecast.promise,
    );
    const { search } = setup();
    await search('London');

    expect(screen.getByRole('status')).toHaveTextContent('Loading weather');
    forecast.resolve(jsonResponse(forecastBody(11.4, 61)));

    const card = await screen.findByRole('article', { name: 'Weather in London' });
    expect(card).toHaveTextContent('London, Testland');
    expect(card).toHaveTextContent('11 °C');
    expect(card).toHaveTextContent('Slight rain');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows the temperature in the chosen units', async () => {
    mockWeatherApi(0);
    const { user, search } = setup();
    await user.selectOptions(screen.getByLabelText('Units'), 'imperial');
    await search('Oslo');
    expect(await screen.findByRole('article')).toHaveTextContent('32 °F');
  });

  it('does not search for an empty or blank city', async () => {
    const fetchSpy = mockWeatherApi();
    const { user } = setup();
    await user.type(screen.getByLabelText('City'), '   {Enter}');
    expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('tells the user when the city is not found', async () => {
    mockFetch(() => Promise.resolve(jsonResponse({ generationtime_ms: 0.1 })));
    const { search } = setup();
    await search('Nowhere');
    expect(await screen.findByRole('alert')).toHaveTextContent('City "Nowhere" was not found.');
  });

  it('shows a readable message when the network is down', async () => {
    mockFetch(() => Promise.reject(new TypeError('Failed to fetch')));
    const { search } = setup();
    await search('London');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Network error. Check your connection and try again.',
    );
  });

  it('shows a readable message when the service fails', async () => {
    mockFetch(() => Promise.resolve(jsonResponse({}, 500)));
    const { search } = setup();
    await search('London');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The city search is unavailable (HTTP 500)',
    );
  });

  it('ignores a stale response that arrives after a newer search', async () => {
    const slowFirst = deferred<Response>();
    mockFetch((url) => {
      const name = url.searchParams.get('name');
      if (name === 'Athens') return slowFirst.promise;
      if (name) return Promise.resolve(jsonResponse(geocodingBody(name)));
      return Promise.resolve(jsonResponse(forecastBody(20)));
    });
    const { search } = setup();

    await search('Athens');
    await search('Berlin');
    await screen.findByRole('article', { name: 'Weather in Berlin' });

    slowFirst.resolve(jsonResponse(geocodingBody('Athens')));
    await slowFirst.promise;
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });

    expect(screen.getByRole('article', { name: 'Weather in Berlin' })).toBeInTheDocument();
    expect(screen.queryByText(/Athens/u)).not.toBeInTheDocument();
  });
});

describe('saved locations', () => {
  async function searchAndSave(city: string) {
    const env = setup();
    await env.search(city);
    await env.user.click(await screen.findByRole('button', { name: 'Add to saved' }));
    return env;
  }

  it('adds the current result once and marks it as saved', async () => {
    mockWeatherApi(12);
    await searchAndSave('Paris');

    expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled();
    const list = screen.getByRole('list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(1);
    expect(list).toHaveTextContent('Paris, Testland');
    expect(list).toHaveTextContent('12 °C');
  });

  it('removes a location', async () => {
    mockWeatherApi();
    const { user } = await searchAndSave('Paris');
    await user.click(screen.getByRole('button', { name: 'Remove Paris, Testland' }));
    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('refetches one location and shows the new weather', async () => {
    const spy = mockWeatherApi(12);
    const { user } = await searchAndSave('Paris');

    const fresh = deferred<Response>();
    spy.mockImplementation(() => fresh.promise);
    await user.click(screen.getByRole('button', { name: 'Refetch Paris, Testland' }));

    const row = screen.getByRole('listitem');
    expect(within(row).getByRole('status')).toHaveTextContent('Updating');
    expect(within(row).getByRole('button', { name: /Refetch/u })).toBeDisabled();

    fresh.resolve(jsonResponse(forecastBody(25)));
    expect(await within(row).findByText(/25 °C/u)).toBeInTheDocument();
    expect(within(row).queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows an error on the row when a refetch fails', async () => {
    const spy = mockWeatherApi(12);
    const { user } = await searchAndSave('Paris');

    spy.mockImplementation(() => Promise.resolve(jsonResponse({}, 503)));
    await user.click(screen.getByRole('button', { name: 'Refetch Paris, Testland' }));

    const row = screen.getByRole('listitem');
    expect(await within(row).findByRole('alert')).toHaveTextContent(
      'The weather service is unavailable (HTTP 503)',
    );
    expect(row).toHaveTextContent('12 °C');
  });

  it('restores saved locations after a reload', async () => {
    mockWeatherApi(12);
    const { unmount } = await searchAndSave('Paris');

    unmount();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();

    render(<App />);
    expect(screen.getByRole('list')).toHaveTextContent('Paris, Testland');
  });
});

describe('error boundary', () => {
  it('shows a fallback on a render crash and recovers with Try again', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { user } = setup();

    await user.click(screen.getByRole('button', { name: 'Throw test error' }));

    expect(screen.getByText('The results could not be shown.')).toBeInTheDocument();
    expect(screen.getByLabelText('City')).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.queryByText('The results could not be shown.')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Throw test error' })).toBeInTheDocument();
  });
});
