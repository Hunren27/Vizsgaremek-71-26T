import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { productService } from '../api';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { ProductImage } from '../components/product/ProductImage';
import { useCart } from '../context/CartContext';
import type { Product } from '../models/Product';
import { PATHS } from '../router/paths';
import { formatPrice } from '../utils/formatPrice';

export function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { addItem, busy } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [quantity, setQuantity] = useState(1);

  const loadProduct = useCallback(async () => {
    const productId = Number(id);
    if (!id || Number.isNaN(productId)) {
      setLoadError(new Error('Érvénytelen termék azonosító.'));
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const data = await productService.getById(productId);
      setProduct(data);
      setLoadError(null);
    } catch (error) {
      setLoadError(error);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadProduct();
  }, [loadProduct]);

  if (isLoading) {
    return (
      <div className="container text-center py-5">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Betöltés…</span>
        </div>
      </div>
    );
  }

  if (loadError !== null || !product) {
    return (
      <div className="container py-4">
        {loadError !== null && <ErrorAlert error={loadError} onRetry={loadProduct} />}
        <Link to={PATHS.shop} className="btn btn-outline-dark rounded-0">
          &larr; Vissza az üzletbe
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0;

  return (
    <div className="container">
      {/* Morzsamenü */}
      <nav aria-label="breadcrumb" className="mb-4">
        <ol className="breadcrumb small">
          <li className="breadcrumb-item">
            <Link to={PATHS.home} className="text-decoration-none text-muted">
              Főoldal
            </Link>
          </li>
          <li className="breadcrumb-item">
            <Link to={PATHS.shop} className="text-decoration-none text-muted">
              Üzlet
            </Link>
          </li>
          <li className="breadcrumb-item active text-dark" aria-current="page">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="row g-5">
        {/* Bal oldal: Négyzetes termékkép */}
        <div className="col-md-6">
          <div
            className="bg-light border d-flex align-items-center justify-content-center"
            style={{ aspectRatio: '1 / 1' }}
          >
            <ProductImage id={product.id} name={product.name} imageType={product.imageType} eager />
          </div>
        </div>

        {/* Jobb oldal: Termékinformációk és kosárba tétel */}
        <div className="col-md-6 d-flex flex-column">
          <h1 className="h2 fw-bold mb-2">{product.name}</h1>
          <p className="h4 fw-semibold text-dark mb-4">{formatPrice(product.price)}</p>

          <p className="text-secondary mb-4">
            {product.description || 'Ehhez a termékhez még nem adtak meg részletes leírást.'}
          </p>

          <div className="mb-4">
            <span
              className={`badge rounded-0 px-3 py-2 ${
                isOutOfStock
                  ? 'bg-secondary'
                  : 'bg-success-subtle text-success-emphasis border border-success-subtle'
              }`}
            >
              {isOutOfStock ? 'Jelenleg nincs készleten' : `Készleten: ${product.stock} db`}
            </span>
          </div>

          {!isOutOfStock && (
            <div className="d-flex align-items-center gap-3 mb-4">
              <div className="input-group" style={{ width: '130px' }}>
                <button
                  type="button"
                  className="btn btn-outline-dark rounded-0"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                >
                  &minus;
                </button>
                <input
                  type="number"
                  className="form-control text-center rounded-0 border-dark"
                  value={quantity}
                  min={1}
                  max={product.stock}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (Number.isInteger(val)) {
                      setQuantity(Math.min(product.stock, Math.max(1, val)));
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn btn-outline-dark rounded-0"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  disabled={quantity >= product.stock}
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className="btn btn-dark rounded-0 px-4 py-2 flex-grow-1"
                onClick={() => addItem(product, quantity)}
                disabled={busy}
              >
                Kosárba teszem
              </button>
            </div>
          )}

          <div className="mt-auto pt-4 border-top">
            <Link to={PATHS.shop} className="text-dark text-decoration-none small fw-medium">
              &larr; Vissza az összes termékhez
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
