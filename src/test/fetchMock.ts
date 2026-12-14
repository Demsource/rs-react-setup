// Test helpers: fake Open-Meteo responses served through a spied global fetch.

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function geocodingBody(name: string, country = 'Testland') {
  return { results: [{ name, country, latitude: name.length, longitude: 10 }] };
}

export function forecastBody(temperature: number, code = 0) {
  return { current: { temperature_2m: temperature, weather_code: code } };
}

type Handler = (url: URL) => Promise<Response>;

export function mockFetch(handler: Handler) {
  return vi
    .spyOn(globalThis, 'fetch')
    .mockImplementation((input) =>
      handler(new URL(input instanceof Request ? input.url : String(input))),
    );
}

/** Answers geocoding by city name and forecasts with a fixed temperature. */
export function mockWeatherApi(temperature = 12, code = 3) {
  return mockFetch((url) =>
    Promise.resolve(
      url.hostname.startsWith('geocoding')
        ? jsonResponse(geocodingBody(url.searchParams.get('name') ?? ''))
        : jsonResponse(forecastBody(temperature, code)),
    ),
  );
}

export function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}
