import { Link } from 'react-router';
import type { Product } from '../../models/Product';
import { getProductDetailsPath } from '../../router/paths';
import { formatPrice } from '../../utils/formatPrice';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const isOutOfStock = product.stock <= 0;

  return (
    <div className="card h-100 border-0 shadow-sm product-card">
      {/* Négyzetes termékkép helyőrző */}
      <Link to={getProductDetailsPath(product.id)} className="text-decoration-none">
        <div
          className="bg-light d-flex align-items-center justify-content-center position-relative overflow-hidden"
          style={{ aspectRatio: '1 / 1' }}
        >
          <span className="text-muted fs-1 fw-light select-none">
            {product.name.charAt(0).toUpperCase()}
          </span>
          {isOutOfStock && (
            <span className="badge bg-secondary position-absolute top-0 end-0 m-2 rounded-0">
              Elfogyott
            </span>
          )}
        </div>
      </Link>

      {/* Termék adatok */}
      <div className="card-body d-flex flex-column px-2 pt-3 pb-2">
        <h2 className="h6 fw-semibold mb-1">
          <Link
            to={getProductDetailsPath(product.id)}
            className="text-dark text-decoration-none stretched-link"
          >
            {product.name}
          </Link>
        </h2>

        {product.description && (
          <p className="text-muted small text-truncate mb-2">{product.description}</p>
        )}

        <div className="mt-auto pt-2 d-flex align-items-center justify-content-between">
          <span className="fw-bold text-dark">{formatPrice(product.price)}</span>
          <span className="small text-muted">
            {isOutOfStock ? 'Nincs készleten' : `${product.stock} db`}
          </span>
        </div>
      </div>
    </div>
  );
}
