import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext';
import type { Order, OrderStatus } from '../models/Order';
import { PATHS } from '../router/paths';
import { formatPrice } from '../utils/formatPrice';
import { cartService } from '../api';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { ProductImage } from '../components/product/ProductImage';

// Rendelési állapotok magyar címkéi és színei
const STATUS_LABELS: Record<OrderStatus, { text: string; badgeClass: string }> = {
  PLACED: { text: 'Utánvét – fizetésre vár', badgeClass: 'bg-secondary text-white' },
  PAID: { text: 'Fizetve / Feldolgozás alatt', badgeClass: 'bg-warning text-dark' },
  FULFILLED: { text: 'Teljesítve / Kiszállítva', badgeClass: 'bg-success text-white' },
  CANCELLED: { text: 'Törölve', badgeClass: 'bg-secondary text-white' },
};

export function AccountPage() {
  const { user, logout } = useAuth();

  // A bejelentkezett felhasználóhoz tartozó rendelések szűrése
  const [myOrders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  useEffect(() => {
    let active = true;
    cartService.orders()
      .then((orders) => { if (active) setOrders(orders); })
      .catch((err) => { if (active) setError(err); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user?.id]);

  if (!user) {
    return null;
  }

  return (
    <div className="container">
      {/* Oldal fejléce */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-2 border-bottom gap-2">
        <div>
          <h1 className="h2 fw-bold mb-1">Fiókom</h1>
          <p className="text-muted small mb-0">Személyes adatok és korábbi rendelések</p>
        </div>
        <button
          type="button"
          className="btn btn-outline-dark btn-sm rounded-0 px-3"
          onClick={logout}
        >
          Kijelentkezés
        </button>
      </div>

      <div className="row g-4">
        {/* Bal oldal: Profil adatok */}
        <div className="col-lg-4">
          <div className="bg-light border p-4">
            <h2 className="h5 fw-bold mb-3">Profil adatok</h2>
            <div className="mb-2 small">
              <span className="text-muted d-block">Név:</span>
              <span className="fw-semibold">{user.name}</span>
            </div>
            <div className="mb-2 small">
              <span className="text-muted d-block">E-mail cím:</span>
              <span className="fw-semibold">{user.email}</span>
            </div>
            <div className="small">
              <span className="text-muted d-block">Szerepkör:</span>
              <span className="badge bg-dark rounded-0 mt-1">
                {user.role === 'ADMIN' ? 'Adminisztrátor' : 'Vásárló'}
              </span>
            </div>
          </div>
        </div>

        {/* Jobb oldal: Rendelési előzmények */}
        <div className="col-lg-8">
          <h2 className="h5 fw-bold mb-3">Rendeléseim ({myOrders.length})</h2>

          {loading ? <p role="status">Betöltés…</p> : error ? <ErrorAlert error={error} /> : myOrders.length === 0 ? (
            <div className="bg-light border p-4 text-center">
              <p className="text-muted mb-3">Még nincs rögzített rendelésed ezen a fiókon.</p>
              <Link to={PATHS.shop} className="btn btn-dark btn-sm rounded-0 px-4">
                Vásárlás indítása
              </Link>
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {myOrders.map((order) => {
                const statusInfo = STATUS_LABELS[order.status];
                const formattedDate = new Date(order.createdAt).toLocaleDateString('hu-HU');

                return (
                  <div key={order.id} className="border bg-white p-3 p-md-4 shadow-sm">
                    {/* Rendelés fejléc */}
                    <div className="d-flex flex-wrap justify-content-between align-items-center border-bottom pb-2 mb-3 gap-2">
                      <div>
                        <span className="fw-bold me-2">{order.id}</span>
                        <span className="text-muted small">({formattedDate})</span>
                      </div>
                      <span className={`badge rounded-0 px-2 py-1 ${statusInfo.badgeClass}`}>
                        {statusInfo.text}
                      </span>
                    </div>

                    {/* Rendelt tételek */}
                    <ul className="list-unstyled small mb-3">
                      {order.items.map((item) => (
                        <li
                          key={item.productId}
                          className="d-flex align-items-center gap-2 py-1 text-secondary"
                        >
                          <ProductImage id={item.productId} name={item.productName} imageType={item.imageType} size={40} />
                          <span className="me-auto">
                            {item.productName} &times; {item.quantity} db
                          </span>
                          <span>{formatPrice(item.unitPrice * item.quantity)}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Szállítási cím és végösszeg */}
                    <div className="d-flex flex-wrap justify-content-between align-items-center pt-2 border-top small">
                      <span className="text-muted">Szállítás: {order.shippingAddress}</span>
                      <span className="fw-bold fs-6 text-dark">
                        Összesen: {formatPrice(order.totalAmount)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
