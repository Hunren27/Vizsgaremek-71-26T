import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { OrderSummary } from '../components/cart/OrderSummary';
import { useCart } from '../context/CartContext';
import { PATHS } from '../router/paths';
import { formatPrice } from '../utils/formatPrice';
import { useAuth } from '../context/AuthContext';
import type { OrderFormData, Receipt } from '../api/CartService';
import { ErrorAlert } from '../components/common/ErrorAlert';

export function CheckoutPage() {
  const { items, totalPrice, shippingCost, grandTotal, checkout, busy, error, openCart } = useCart();
  const insufficient = items.some(({ product, quantity }) => quantity > product.stock);
  const { user } = useAuth();

  const [formData, setFormData] = useState<OrderFormData>({
    fullName: user?.name ?? '',
    email: user?.email ?? '',
    phone: '',
    postalCode: '',
    city: '',
    address: '',
    paymentMethod: 'card',
    note: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof OrderFormData, string>>>({});
  const [orderCompleted, setOrderCompleted] = useState<Receipt | null>(null);

  function validate(): boolean {
    const nextErrors: Partial<Record<keyof OrderFormData, string>> = {};
    if (formData.fullName.trim().length < 3) nextErrors.fullName = 'Add meg a teljes nevedet.';
    if (!formData.email.includes('@')) nextErrors.email = 'Érvényes e-mail címet adj meg.';
    if (!/^\+?[\d ()-]+$/.test(formData.phone.trim()) || formData.phone.replace(/\D/g, '').length < 7)
      nextErrors.phone = 'Add meg a telefonszámodat.';
    if (!/^\d{4}$/.test(formData.postalCode.trim())) {
      nextErrors.postalCode = '4 számjegyű irányítószám kell.';
    }
    if (formData.city.trim().length < 2) nextErrors.city = 'Add meg a települést.';
    if (formData.address.trim().length < 5) nextErrors.address = 'Add meg az utcát és házszámot.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  // Rendelés véglegesítése és mentése
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy || insufficient || !validate()) return;
    const receipt = await checkout(formData);
    if (!receipt) return;
    setOrderCompleted(receipt);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }


  if (orderCompleted) {
    return (
      <div className="container py-5">
        <div
          className="mx-auto bg-light border p-4 p-md-5 text-center"
          style={{ maxWidth: '600px' }}
        >
          <div className="display-6 text-success mb-3">&#10003;</div>
          <h1 className="h3 fw-bold mb-2">
            Köszönjük a rendelésedet, {orderCompleted.customerName}!
          </h1>
          <p className="text-muted mb-4">A rendelésedet sikeresen rögzítettük.{' '}
            {orderCompleted.status === 'PLACED' ? 'Fizetés átvételkor.' : 'Sikeres szimulált fizetés.'}
          </p>
          <div className="bg-white border p-3 mb-4 text-start small">
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Rendelésszám:</span>
              <span className="fw-bold">{orderCompleted.orderNumber}</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-muted">Fizetendő végösszeg:</span>
              <span className="fw-bold">{formatPrice(orderCompleted.finalTotal)}</span>
            </div>
          </div>
          <Link to={PATHS.account} className="btn btn-outline-dark rounded-0 me-2">Rendeléseim</Link>
          <Link to={PATHS.shop} className="btn btn-dark rounded-0 px-4 py-2">
            Vissza az üzletbe
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    if (busy) return <p role="status">Kosár betöltése…</p>;
    return (
      <div className="container py-5 text-center">
        {error !== null && <ErrorAlert error={error} />}
        <h1 className="h3 fw-bold mb-3">A kosarad jelenleg üres</h1>
        <p className="text-muted mb-4">Először helyezz legalább egy terméket a kosaradba.</p>
        <Link to={PATHS.shop} className="btn btn-dark rounded-0 px-4 py-2">
          Irány az üzlet
        </Link>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="mb-4 pb-2 border-bottom">
        <h1 className="h2 fw-bold mb-1">Pénztár</h1>
        <p className="text-muted small mb-0">Szállítási adatok és rendelés véglegesítése</p>
      </div>

      <div className="row g-5">
        <div className="col-lg-7">
          <form onSubmit={handleSubmit} noValidate>
            <h2 className="h5 fw-bold mb-3">1. Szállítási adatok</h2>
            <div className="row g-3 mb-4">
              <div className="col-12">
                <label htmlFor="checkout-name" className="form-label small fw-semibold">
                  Teljes név *
                </label>
                <input
                  id="checkout-name"
                  maxLength={200}
                  type="text"
                  className={`form-control rounded-0 ${errors.fullName ? 'is-invalid' : ''}`}
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                />
                {errors.fullName && <div className="invalid-feedback">{errors.fullName}</div>}
              </div>

              <div className="col-md-6">
                <label htmlFor="checkout-email" className="form-label small fw-semibold">
                  E-mail cím *
                </label>
                <input
                  id="checkout-email"
                  maxLength={254}
                  type="email"
                  className={`form-control rounded-0 ${errors.email ? 'is-invalid' : ''}`}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
                {errors.email && <div className="invalid-feedback">{errors.email}</div>}
              </div>

              <div className="col-md-6">
                <label htmlFor="checkout-phone" className="form-label small fw-semibold">
                  Telefonszám *
                </label>
                <input
                  id="checkout-phone"
                  maxLength={32}
                  type="tel"
                  className={`form-control rounded-0 ${errors.phone ? 'is-invalid' : ''}`}
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
                {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
              </div>

              <div className="col-md-4">
                <label htmlFor="checkout-zip" className="form-label small fw-semibold">
                  Irányítószám *
                </label>
                <input
                  id="checkout-zip"
                  type="text"
                  maxLength={4}
                  className={`form-control rounded-0 ${errors.postalCode ? 'is-invalid' : ''}`}
                  value={formData.postalCode}
                  onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                />
                {errors.postalCode && <div className="invalid-feedback">{errors.postalCode}</div>}
              </div>

              <div className="col-md-8">
                <label htmlFor="checkout-city" className="form-label small fw-semibold">
                  Település *
                </label>
                <input
                  id="checkout-city"
                  maxLength={100}
                  type="text"
                  className={`form-control rounded-0 ${errors.city ? 'is-invalid' : ''}`}
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                />
                {errors.city && <div className="invalid-feedback">{errors.city}</div>}
              </div>

              <div className="col-12">
                <label htmlFor="checkout-address" className="form-label small fw-semibold">
                  Utca, házszám *
                </label>
                <input
                  id="checkout-address"
                  maxLength={255}
                  type="text"
                  className={`form-control rounded-0 ${errors.address ? 'is-invalid' : ''}`}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
                {errors.address && <div className="invalid-feedback">{errors.address}</div>}
              </div>

              <div className="col-12">
                <label htmlFor="checkout-note" className="form-label small fw-semibold">
                  Megjegyzés (opcionális)
                </label>
                <textarea
                  id="checkout-note"
                  maxLength={1000}
                  rows={2}
                  className="form-control rounded-0"
                  value={formData.note}
                  onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                />
              </div>
            </div>

            <h2 className="h5 fw-bold mb-3">2. Fizetési mód</h2>
            <div className="border p-3 mb-4 bg-light">
              <div className="form-check mb-2">
                <input
                  id="pay-card"
                  type="radio"
                  name="paymentMethod"
                  className="form-check-input"
                  checked={formData.paymentMethod === 'card'}
                  onChange={() => setFormData({ ...formData, paymentMethod: 'card' })}
                />
                <label htmlFor="pay-card" className="form-check-label small fw-medium">
                  Online bankkártyás fizetés (szimulált)
                </label>
              </div>
              <div className="form-check">
                <input
                  id="pay-cod"
                  type="radio"
                  name="paymentMethod"
                  className="form-check-input"
                  checked={formData.paymentMethod === 'cod'}
                  onChange={() => setFormData({ ...formData, paymentMethod: 'cod' })}
                />
                                <label htmlFor="pay-cod" className="form-check-label small fw-medium">
                  Utánvét a futárnál
                </label>
              </div>
            </div>

            {error !== null && <ErrorAlert error={error} />}
            {insufficient && (
              <p role="alert">Nincs elegendő készlet.{' '}
                <button type="button" className="btn btn-link" onClick={openCart}>Kosár módosítása</button>
              </p>
            )}
            <button type="submit" disabled={busy || insufficient} className="btn btn-dark rounded-0 w-100 py-3 fw-semibold">
              Rendelés leadása ({formatPrice(grandTotal)})
            </button>
          </form>
        </div>

        <div className="col-lg-5">
          <OrderSummary
            items={items}
            totalPrice={totalPrice}
            shippingCost={shippingCost}
            grandTotal={grandTotal}
          />
        </div>
      </div>
    </div>
  );
}
