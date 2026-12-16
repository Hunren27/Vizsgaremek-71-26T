import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { PATHS } from '../../router/paths';
import { CartDrawer } from '../cart/CartDrawer';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `nav-link px-2 fw-medium ${isActive ? 'text-dark fw-bold border-bottom border-dark border-2' : 'text-secondary'}`;

export function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { totalItems, openCart } = useCart();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();

  return (
    <div className="d-flex flex-column min-vh-100 bg-white">
      <div className="bg-dark text-white text-center py-2 small">
        20.000 Ft feletti vásárlás esetén a kiszállítás ingyenes!
      </div>

      <header className="border-bottom bg-white sticky-top">
        <nav className="navbar navbar-expand-lg navbar-light py-3">
          <div className="container">
            <Link to={PATHS.home} className="navbar-brand fw-bold fs-4 tracking-tight text-dark">
              WebShopProject
            </Link>

            <button
              className="navbar-toggler border-0"
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-controls="mainNavbar"
              aria-expanded={menuOpen}
              aria-label="Menü megnyitása"
            >
              <span className="navbar-toggler-icon" />
            </button>

            <div className={`collapse navbar-collapse${menuOpen ? ' show' : ''}`} id="mainNavbar"
              onClick={() => setMenuOpen(false)}>
              <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-3">
                <li className="nav-item">
                  <NavLink to={PATHS.home} end className={navLinkClass}>
                    Főoldal
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink to={PATHS.shop} className={navLinkClass}>
                    Üzlet
                  </NavLink>
                </li>
                {isAdmin && (
                  <li className="nav-item">
                    <NavLink to={PATHS.adminProducts} className={navLinkClass}>
                      Termékkezelő (Admin)
                    </NavLink>
                  </li>
                )}
              </ul>

              <div className="d-flex align-items-center gap-3">
                <Link
                  to={PATHS.shop}
                  className="btn btn-link text-dark text-decoration-none p-1 small"
                >
                  Keresés
                </Link>
                <span className="text-muted">|</span>

                               {isAuthenticated && user ? (
                  <div className="d-flex align-items-center gap-2">
                    <Link
                      to={PATHS.account}
                      className="small fw-semibold text-dark text-decoration-none"
                      title="Saját fiók és rendelések"
                    >
                      {user.name}
                    </Link>
                    <button
                      type="button"
                      className="btn btn-link text-muted text-decoration-none p-1 small"
                      onClick={logout}
                    >
                      Kilépés
                    </button>
                  </div>
                ) : (

                  <Link
                    to={PATHS.login}
                    className="btn btn-link text-dark text-decoration-none p-1 small"
                  >
                    Bejelentkezés
                  </Link>
                )}

                <button
                  type="button"
                  className="btn btn-outline-dark btn-sm rounded-0 px-3 py-2"
                  onClick={openCart}
                >
                  Kosár{' '}
                  <span className="badge bg-dark text-white ms-1 rounded-pill">{totalItems}</span>
                </button>
              </div>
            </div>
          </div>
        </nav>
      </header>

      <main className="flex-grow-1 py-4">
        <Outlet />
      </main>

      <footer className="border-top bg-light py-4 mt-5">
        <div className="container">
          <div className="row gy-3 align-items-center text-muted small">
            <div className="col-md-6">
              <span className="fw-semibold text-dark">WebShopProject</span> &copy; 2026 –
              Szoftverfejlesztő és tesztelő vizsgaremek
            </div>
            <div className="col-md-6 text-md-end d-flex gap-3 justify-content-md-end">
              <span>Általános szerződési feltételek</span>
              <span>Adatkezelési tájékoztató</span>
              <span>Szállítás és fizetés</span>
            </div>
          </div>
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
}
