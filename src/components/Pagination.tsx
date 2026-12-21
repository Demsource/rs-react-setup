import { Link } from 'react-router';
import { catalogPath } from '../utils/catalogPath.ts';

interface PaginationProps {
  page: number;
  pages: number;
  search: string;
}

export function Pagination({ page, pages, search }: PaginationProps) {
  return (
    <nav aria-label="Pagination">
      {page > 1 && <Link to={catalogPath(page - 1, search)}>Previous</Link>}{' '}
      <span>
        Page {page} of {pages}
      </span>{' '}
      {page < pages && <Link to={catalogPath(page + 1, search)}>Next</Link>}
    </nav>
  );
}
