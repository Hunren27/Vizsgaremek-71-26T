import type { CartItem } from '../../context/CartContext';
import { formatPrice } from '../../utils/formatPrice';

interface OrderSummaryProps {
  items: CartItem[];
  totalPrice: number;
  shippingCost: number;
  grandTotal: number;
}

export function OrderSummary({
  items,
  totalPrice,
  shippingCost,
  grandTotal,
}: OrderSummaryProps) {
  return (
    <div className="bg-light border p-4">
      <h2 className="h5 fw-bold mb-3">Rendelés összegzése</h2>

      <div className="border-bottom pb-3 mb-3">
        {items.map(({ product, quantity }) => (
          <div key={product.id} className="d-flex justify-content-between small mb-2">
            <span>
              {product.name} <strong>&times; {quantity}</strong>
            </span>
            <span>{formatPrice(product.price * quantity)}</span>
          </div>
        ))}
      </div>

      <div className="d-flex justify-content-between small mb-2">
        <span className="text-muted">Részösszeg:</span>
        <span>{formatPrice(totalPrice)}</span>
      </div>

      <div className="d-flex justify-content-between small mb-3 pb-3 border-bottom">
        <span className="text-muted">Szállítási díj:</span>
        <span>{shippingCost === 0 ? 'Ingyenes' : formatPrice(shippingCost)}</span>
      </div>

      <div className="d-flex justify-content-between align-items-center">
        <span className="fw-bold">Összesen:</span>
        <span className="h5 fw-bold mb-0">{formatPrice(grandTotal)}</span>
      </div>
    </div>
  );
}
