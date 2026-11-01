import { Link } from 'react-router';
import { PATHS } from '../router/paths';

export function NotFoundPage() {
  return (
    <div className="text-center py-5">
      <h1 className="display-6">404</h1>
      <p>Ez az oldal nem található.</p>
      <Link to={PATHS.home}>Vissza a főoldalra</Link>
    </div>
  );
}
