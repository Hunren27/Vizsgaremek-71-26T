import { Link, NavLink, Outlet } from 'react-router';
import { PATHS } from '../../router/paths';

const navLinkClass = ({ isActive }: { isActive: boolean }) => `nav-link${isActive ? ' active' : ''}`;

// Header + page content. The full header (search, categories, cart, user menu) comes later.
export function MainLayout() {
  return (
    <>
      <header className="navbar navbar-dark bg-dark">
        <nav className="container">
          <Link to={PATHS.home} className="navbar-brand">
            WebShopProject
          </Link>
          <ul className="navbar-nav flex-row gap-3">
            <li className="nav-item">
              <NavLink to={PATHS.home} end className={navLinkClass}>
                Főoldal
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to={PATHS.products} className={navLinkClass}>
                Termékek
              </NavLink>
            </li>
          </ul>
        </nav>
      </header>

      <main className="container py-4">
        <Outlet />
      </main>
    </>
  );
}
