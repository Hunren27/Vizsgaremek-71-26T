import { Link } from 'react-router';
import { PATHS } from '../router/paths';

// Placeholder landing page - the real home page (hero, categories, featured products) comes later
export function HomePage() {
  return (
    <div className="py-4">
      <h1 className="display-6">WebShopProject</h1>
      <p className="lead">
        Ez a projekt váza: egy adatbázistábla, egy CRUD REST API és egy felület, amely használja.
      </p>
      <Link to={PATHS.products} className="btn btn-primary">
        Termékek kezelése
      </Link>
    </div>
  );
}
