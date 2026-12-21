import { Link, useLocation, useParams } from 'react-router';

export function CloseLink() {
  const { page } = useParams();
  const { search } = useLocation();

  return (
    <Link to={{ pathname: `/${page}`, search }} preventScrollReset>
      Close
    </Link>
  );
}
