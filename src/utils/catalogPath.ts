export function catalogPath(page: number, search: string): string {
  const query = search ? `?${new URLSearchParams({ search })}` : '';
  return `/${page}${query}`;
}
