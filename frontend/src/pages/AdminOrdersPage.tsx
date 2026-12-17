import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { cartService } from '../api';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { ProductImage } from '../components/product/ProductImage';
import type { Order, OrderStatus } from '../models/Order';
import { PATHS } from '../router/paths';
import { formatPrice } from '../utils/formatPrice';

const STATUS_BADGES: Record<OrderStatus, { label: string; className: string }> = {
  PLACED: { label: 'Utánvét – fizetésre vár', className: 'bg-secondary text-white' },
  PAID: { label: 'Fizetve / Feldolgozásra vár', className: 'bg-warning text-dark' },
  FULFILLED: { label: 'Teljesítve', className: 'bg-success text-white' },
  CANCELLED: { label: 'Törölve', className: 'bg-secondary text-white' },
};

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setMessage('');
    cartService.adminOrders()
      .then((data) => { if (active) setOrders(data); })
      .catch((err) => { if (active) setError(err); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [refresh]);

  async function advance(order: Order) {
    const status = order.status === 'PLACED' ? 'PAID' : 'FULFILLED';
    const question = status === 'PAID'
      ? `Átvetted a teljes összeget (${formatPrice(order.totalAmount)})?`
      : 'Teljesítettként jelölöd a rendelést?';
    if (!window.confirm(`${order.id} – ${question}`)) return;
    setPending(order.id);
    setError(null);
    setMessage('');
    try {
      const updated = await cartService.updateOrderStatus(order.id, status);
      setOrders((current) => current.map((row) => row.id === updated.id ? { ...row, ...updated } : row));
      setMessage(`${updated.id}: ${STATUS_BADGES[updated.status].label}`);
    } catch (err) {
      setError(err);
    } finally {
      setPending(null);
    }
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
        <div className="btn-group btn-group-sm flex-wrap" role="group" aria-label="Állapot szűrő">
          <button
            type="button"
            className={`btn rounded-0 ${statusFilter === 'ALL' ? 'btn-dark' : 'btn-outline-dark'}`}
            onClick={() => setStatusFilter('ALL')}
          >
            Összes ({orders.length})
          </button>
          <button
            type="button"
            className={`btn rounded-0 ${statusFilter === 'PLACED' ? 'btn-dark' : 'btn-outline-dark'}`}
            onClick={() => setStatusFilter('PLACED')}
          >
            Fizetésre vár ({orders.filter((o) => o.status === 'PLACED').length})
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
        <button type="button" className="btn btn-sm btn-outline-dark rounded-0"
          disabled={loading || !!pending} onClick={() => setRefresh(refresh + 1)}>
          Frissítés
        </button>
      </div>

      {/* Rendelések táblázata */}
      {message && <div role="status" className="alert alert-success">{message}</div>}
      {error !== null && <ErrorAlert error={error} onRetry={() => setRefresh(refresh + 1)} />}
      {loading ? <p role="status">Rendelések betöltése…</p> : error !== null ? null : filteredOrders.length === 0 ? (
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
                    <td>
                      <strong>{order.id}</strong>
                      <div className="text-muted">{new Date(order.createdAt).toLocaleString('hu-HU')}</div>
                    </td>
                    <td>
                      <div className="fw-semibold">{order.customerName}</div>
                      <div className="text-muted">{order.customerEmail}</div>
                      {order.phone && <div>{order.phone}</div>}
                      <div className="text-muted">{order.shippingAddress}</div>
                      {order.note && <div className="text-break">Megjegyzés: {order.note}</div>}
                    </td>
                    <td>
                      <ul className="list-unstyled mb-0">
                        {order.items.map((item) => (
                          <li key={item.productId} className="d-flex align-items-center gap-2 py-1">
                            <ProductImage id={item.productId} name={item.productName} imageType={item.imageType} size={36} />
                            {item.productName} – {item.quantity} × {formatPrice(item.unitPrice)}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td>
                      <strong>{formatPrice(order.totalAmount)}</strong>
                      {order.shippingCost !== null && <div>Szállítás: {formatPrice(order.shippingCost)}</div>}
                      {order.paymentMethod && <div>{order.paymentMethod === 'cod' ? 'Utánvét' : 'Bankkártya'}</div>}
                    </td>
                    <td>
                      <span className={`badge rounded-0 ${badge.className}`}>{badge.label}</span>
                    </td>
                    <td className="text-end">
                      {order.status === 'PAID' || (order.status === 'PLACED' && order.paymentMethod === 'cod') ? (
                        <button
                          type="button"
                          className="btn btn-dark btn-sm rounded-0"
                          onClick={() => advance(order)}
                          disabled={pending !== null}
                        >
                          {pending === order.id ? 'Mentés…' : order.status === 'PLACED' ? 'Fizetés rögzítése' : 'Teljesítés'}
                        </button>
                      ) : (
                        <span className="text-muted">—</span>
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
