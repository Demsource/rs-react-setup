export const shirt = { id: 1, title: 'Shirt', price: 10, image: 'shirt.png' };
export const mug = { id: 2, title: 'Mug', price: 5.5, image: 'mug.png' };

export const okResponse = (body: unknown = [shirt]) => Response.json(body);
export const mockFetch = () => vi.spyOn(globalThis, 'fetch');

// A response that stays unfinished until the test resolves it.
export function pendingResponse() {
  let resolve!: (response: Response) => void;
  const promise = new Promise<Response>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}
