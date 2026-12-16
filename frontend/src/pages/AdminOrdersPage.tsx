import { useState } from 'react';
import { Link } from 'react-router';
import type { Order, OrderStatus } from '../models/Order';
import { PATHS } from '../router/paths';
import { formatPrice } from '../utils/formatPrice';
import { getStoredOrders, updateStoredOrderStatus } from '../utils/orderStorage';

const STATUS_BADGES: Record<OrderStatus, { label: string; className: string }> = {
  PLACED: { label: 'Utánvét – fizetésre vár', className: 'bg-secondary text-white' },
  PAID: { label: 'Fizetve / Feldolgozásra vár', className: 'bg-warning text-dark' },
  FULFILLED: { label: 'Teljesítve (FULFILLED)', className: 'bg-success text-white' },
  CANCELLED: { label: 'Törölve', className: 'bg-secondary text-white' },
};

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>(() => getStoredOrders());
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');

  // Rendelés státuszának átállítása teljesítettre (FULFILLED)
  function handleMarkFulfilled(orderId: string) {
    updateStoredOrderStatus(orderId, 'FULFILLED');
    setOrders(getStoredOrders());
  }

  const filteredOrders =
    statusFilter === 'ALL' ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <div className="container">
      {/* Admin almenü és cím */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-2 border-bottom gap-2">
        <div>
          <h1 className="h2 fw-bold mb-1">Admin – Rendelések kezelése</h1>
          <p className="text-muted small mb-0">Beérkezett rendelések feldolgozása és teljesítése</p>
        </div>

        <div className="d-flex gap-2">
          <Link to={PATHS.adminProducts} className="btn btn-outline-dark btn-sm rounded-0">
            Termékek
          </Link>
          <Link to={PATHS.adminOrders} className="btn btn-dark btn-sm rounded-0">
            Rendelések
          </Link>
          <Link to={PATHS.adminUsers} className="btn btn-outline-dark btn-sm rounded-0">
            Felhasználók
          </Link>
        </div>
      </div>

      {/* Szűrő gombok */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <div className="btn-group btn-group-sm" role="group" aria-label="Állapot szűrő">
          <button
            type="button"
            className={`btn rounded-0 ${statusFilter === 'ALL' ? 'btn-dark' : 'btn-outline-dark'}`}
            onClick={() => setStatusFilter('ALL')}
          >
            Összes ({orders.length})
          </button>
          <button
            type="button"
            className={`btn rounded-0 ${statusFilter === 'PAID' ? 'btn-dark' : 'btn-outline-dark'}`}
            onClick={() => setStatusFilter('PAID')}
          >
            Fizetve ({orders.filter((o) => o.status === 'PAID').length})
          </button>
          <button
            type="button"
            className={`btn rounded-0 ${statusFilter === 'FULFILLED' ? 'btn-dark' : 'btn-outline-dark'}`}
            onClick={() => setStatusFilter('FULFILLED')}
          >
            Teljesítve ({orders.filter((o) => o.status === 'FULFILLED').length})
          </button>
        </div>
      </div>

      {/* Rendelések táblázata */}
      {filteredOrders.length === 0 ? (
        <div className="bg-light border p-4 text-center text-muted">
          Nincs a szűrésnek megfelelő rendelés.
        </div>
      ) : (
        <div className="table-responsive border">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>Rendelésszám</th>
                <th>Vásárló</th>
                <th>Tételek</th>
                <th>Végösszeg</th>
                <th>Állapot</th>
                <th className="text-end">Művelet</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => {
                const badge = STATUS_BADGES[order.status];
                return (
                  <tr key={order.id}>
                    <td className="fw-bold">{order.id}</td>
                    <td>
                      <div className="fw-semibold">{order.customerName}</div>
                      <div className="text-muted">{order.customerEmail}</div>
                      <div className="text-muted">{order.shippingAddress}</div>
                    </td>
                    <td>
                      <ul className="list-unstyled mb-0">
                        {order.items.map((item) => (
                          <li key={item.productId}>
                            {item.productName} &times; {item.quantity} db
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="fw-bold">{formatPrice(order.totalAmount)}</td>
                    <td>
                      <span className={`badge rounded-0 ${badge.className}`}>{badge.label}</span>
                    </td>
                    <td className="text-end">
                      {order.status === 'PAID' ? (
                        <button
                          type="button"
                          className="btn btn-dark btn-sm rounded-0"
                          onClick={() => handleMarkFulfilled(order.id)}
                        >
                          Teljesítve (FULFILLED)
                        </button>
                      ) : (
                        <span className="text-muted">Feldolgozva</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
