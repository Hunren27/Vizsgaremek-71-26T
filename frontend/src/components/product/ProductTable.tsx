import type { Product } from '../../models/Product';
import { formatPrice } from '../../utils/formatPrice';
import { ProductImage } from './ProductImage';

const LOW_STOCK_THRESHOLD = 5;

interface ProductTableProps {
  products: Product[];
  disabled: boolean;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) {
    return <span className="badge text-bg-danger">Elfogyott</span>;
  }
  if (stock <= LOW_STOCK_THRESHOLD) {
    return <span className="badge text-bg-warning">{stock} db</span>;
  }
  return <span className="badge text-bg-success">{stock} db</span>;
}

export function ProductTable({ products, disabled, onEdit, onDelete }: ProductTableProps) {
  if (products.length === 0) {
    return <p className="text-body-secondary">Még nincs termék – vegyél fel egyet a fenti űrlappal.</p>;
  }

  return (
    // table-responsive: on a narrow phone screen the table scrolls sideways instead of breaking the layout
    <div className="table-responsive">
      <table className="table table-hover align-middle">
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">Kép</th>
            <th scope="col">Név</th>
            <th scope="col" className="text-end">
              Ár
            </th>
            <th scope="col">Készlet</th>
            <th scope="col" className="text-end">
              Műveletek
            </th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td>{product.id}</td>
              <td><ProductImage id={product.id} name={product.name} imageType={product.imageType} size={56} /></td>
              <td>
                <div className="fw-semibold">{product.name}</div>
                {product.description && <div className="small text-body-secondary">{product.description}</div>}
              </td>
              <td className="text-end text-nowrap">{formatPrice(product.price)}</td>
              <td>
                <StockBadge stock={product.stock} />
              </td>
              <td className="text-end text-nowrap">
                <button type="button" disabled={disabled} className="btn btn-sm btn-outline-primary me-2" onClick={() => onEdit(product)}>
                  Szerkesztés
                </button>
                <button type="button" disabled={disabled} className="btn btn-sm btn-outline-danger" onClick={() => onDelete(product)}>
                  Törlés
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
