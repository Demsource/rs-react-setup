export function catalogPath(page: number, search: string, id?: number): string {
  const path = id === undefined ? `/${page}` : `/${page}/${id}`;
  const query = search ? `?${new URLSearchParams({ search })}` : '';
  return path + query;
}
