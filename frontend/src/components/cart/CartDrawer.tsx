import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { ErrorAlert } from '../common/ErrorAlert';
import { ProductImage } from '../product/ProductImage';
import { useCart } from '../../context/CartContext';
import { getProductDetailsPath, PATHS } from '../../router/paths';
import { formatPrice } from '../../utils/formatPrice';

const FREE_SHIPPING_THRESHOLD = 20000;

export function CartDrawer() {
  const { items, isOpen, totalItems, totalPrice, closeCart, updateQuantity, removeItem, busy, error } =
    useCart();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const panel = dialog.current;
    if (isOpen) panel?.showModal();
    return () => panel?.close();
  }, [isOpen]);

  if (!isOpen) return null;

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - totalPrice);

  return (
      <dialog
        ref={dialog}
        onCancel={closeCart}
        onClick={(event) => {
          if (event.target === event.currentTarget && event.clientX < event.currentTarget.getBoundingClientRect().left) {
            closeCart();
          }
        }}
        className="ms-auto me-0 my-0 p-0 border-0 h-100 bg-white shadow-lg d-flex flex-column"
        style={{ width: '100%', maxWidth: '420px', maxHeight: '100%' }}
        aria-label="Kosár tartalma"
      >
        {/* Fejléc */}
        <div className="p-3 border-bottom d-flex align-items-center justify-content-between">
          <h2 className="h5 fw-bold mb-0">Kosár ({totalItems})</h2>
          <button
            type="button"
            className="btn-close"
            aria-label="Bezárás"
            onClick={closeCart}
          />
        </div>

        {/* Ingyenes szállítás visszajelző sáv */}
        <div className="bg-light px-3 py-2 border-bottom small text-center">
          {totalPrice >= FREE_SHIPPING_THRESHOLD ? (
            <span className="text-success fw-semibold">
              Gratulálunk! A kiszállítás ingyenes.
            </span>
          ) : (
            <span className="text-muted">
              Még <strong>{formatPrice(remainingForFreeShipping)}</strong> az ingyenes szállításhoz!
            </span>
          )}
        </div>

        {error !== null && <ErrorAlert error={error} />}
        {busy && <p role="status" className="m-2 text-center">Kosár frissítése…</p>}
        {/* Kosár tételek listája */}
        <div className="flex-grow-1 overflow-auto p-3">
          {items.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted mb-3">Nincsenek termékek a kosárban.</p>
              <Link
                to={PATHS.shop}
                className="btn btn-dark rounded-0 px-4"
                onClick={closeCart}
              >
                Vásárlás folytatása
              </Link>
            </div>
          ) : (
            <ul className="list-group list-group-flush">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="list-group-item px-0 py-3">
                  <div className="d-flex gap-3">
                    <Link
                      to={getProductDetailsPath(product.id)}
                      onClick={closeCart}
                      className="bg-light border d-flex align-items-center justify-content-center text-decoration-none text-muted fw-light flex-shrink-0"
                      style={{ width: '64px', height: '64px' }}
                    >
                      <ProductImage id={product.id} name={product.name} imageType={product.imageType} size={62} />
                    </Link>

                    {/* Termék név, ár, darabszám */}
                    <div className="flex-grow-1 min-w-0">
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <Link
                          to={getProductDetailsPath(product.id)}
                          onClick={closeCart}
                          className="fw-semibold text-dark text-decoration-none text-truncate"
                        >
                          {product.name}
                        </Link>
                        <button
                          type="button"
                          className="btn btn-link text-muted p-0 text-decoration-none small"
                          title="Törlés a kosárból"
                          onClick={() => removeItem(product.id)}
                          disabled={busy}
                          aria-label={`${product.name} eltávolítása`}
                        >
                          &times;
                        </button>
                      </div>

                      <div className="small text-muted mb-2">
                        {formatPrice(product.price)} / db
                        {quantity > product.stock && <p className="text-danger">Elérhető: {product.stock} db</p>}
                      </div>

                      <div className="d-flex justify-content-between align-items-center">
                        <div className="input-group input-group-sm" style={{ width: '100px' }}>
                          <button
                            type="button"
                            className="btn btn-outline-secondary rounded-0"
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            disabled={busy}
                            aria-label="Mennyiség csökkentése"
                          >
                            &minus;
                          </button>
                          <span className="form-control text-center rounded-0 bg-white">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            className="btn btn-outline-secondary rounded-0"
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            disabled={busy || quantity >= product.stock}
                            aria-label="Mennyiség növelése"
                          >
                            +
                          </button>
                        </div>

                        <span className="fw-bold small">
                          {formatPrice(product.price * quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Lábléc: Végösszeg és Tovább a pénztárhoz */}
        {items.length > 0 && (
          <div className="p-3 border-top bg-light">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="fw-semibold">Részösszeg:</span>
              <span className="h5 fw-bold mb-0">{formatPrice(totalPrice)}</span>
            </div>

            <div className="d-grid gap-2">
              <Link
                to={PATHS.checkout}
                className={`btn btn-dark rounded-0 py-2 text-center${busy ? ' disabled' : ''}`}
                aria-disabled={busy}
                onClick={closeCart}
              >
                Tovább a pénztárhoz
              </Link>
              <button
                type="button"
                className="btn btn-outline-dark btn-sm rounded-0"
                onClick={closeCart}
              >
                Vásárlás folytatása
              </button>
            </div>
          </div>
        )}
      </dialog>
  );
}
