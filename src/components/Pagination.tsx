import { Link } from 'react-router';

interface PaginationProps {
  page: number;
  pages: number;
  search: string;
}

export function Pagination({ page, pages, search }: PaginationProps) {
  const query = search ? `?${new URLSearchParams({ search })}` : '';

  return (
    <nav aria-label="Pagination">
      {page > 1 && <Link to={`/${page - 1}${query}`}>Previous</Link>}{' '}
      <span>
        Page {page} of {pages}
      </span>{' '}
      {page < pages && <Link to={`/${page + 1}${query}`}>Next</Link>}
    </nav>
  );
}
