import { useState, type FormEvent } from 'react';
import type { Product, ProductInput } from '../../models/Product';

interface ProductFormProps {
  /** The product being edited, or null for a new one */
  product: Product | null;
  isSaving: boolean;
  onSubmit: (input: ProductInput) => void;
  onCancel: () => void;
}

// Inputs keep text; it is converted to numbers only on submit.
// The browser checks the basic rules (required, min); the backend validates everything again.
export function ProductForm({ product, isSaving, onSubmit, onCancel }: ProductFormProps) {
  const [name, setName] = useState(product?.name ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [stock, setStock] = useState(product ? String(product.stock) : '0');

  const isEditing = product !== null;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSubmit({
      name: name.trim(),
      description: description.trim() || null,
      price: Number(price),
      stock: Number(stock),
    });
  }

  return (
    <form className="card card-body mb-4" onSubmit={handleSubmit}>
      <h2 className="h5 mb-3">{isEditing ? `Termék szerkesztése (#${product.id})` : 'Új termék'}</h2>

      <div className="row g-3">
        <div className="col-12 col-md-6">
          <label htmlFor="product-name" className="form-label">
            Név
          </label>
          <input
            id="product-name"
            className="form-control"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            minLength={2}
            maxLength={200}
          />
        </div>
        <div className="col-6 col-md-3">
          <label htmlFor="product-price" className="form-label">
            Ár (Ft)
          </label>
          <input
            id="product-price"
            type="number"
            inputMode="numeric"
            className="form-control"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            required
            min={0}
            step={1}
          />
        </div>
        <div className="col-6 col-md-3">
          <label htmlFor="product-stock" className="form-label">
            Készlet (db)
          </label>
          <input
            id="product-stock"
            type="number"
            inputMode="numeric"
            className="form-control"
            value={stock}
            onChange={(event) => setStock(event.target.value)}
            required
            min={0}
            step={1}
          />
        </div>
        <div className="col-12">
          <label htmlFor="product-description" className="form-label">
            Leírás <span className="text-body-secondary">(opcionális)</span>
          </label>
          <textarea
            id="product-description"
            className="form-control"
            rows={2}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={2000}
          />
        </div>
      </div>

      <div className="d-flex gap-2 mt-3">
        <button type="submit" className="btn btn-primary" disabled={isSaving}>
          {isSaving && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          {isEditing ? 'Mentés' : 'Hozzáadás'}
        </button>
        {isEditing && (
          <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={isSaving}>
            Mégse
          </button>
        )}
      </div>
    </form>
  );
}
