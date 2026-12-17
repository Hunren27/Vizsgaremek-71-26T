import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Product, ProductInput } from '../../models/Product';
import { ProductImage } from './ProductImage';

// undefined keeps the existing image, null removes it, a file replaces it.
export type ImageChange = File | null | undefined;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface ProductFormProps {
  /** The product being edited, or null for a new one */
  product: Product | null;
  isSaving: boolean;
  onSubmit: (input: ProductInput, image: ImageChange) => void;
  onCancel: () => void;
}

// Inputs keep text; it is converted to numbers only on submit.
// The browser checks the basic rules (required, min); the backend validates everything again.
export function ProductForm({ product, isSaving, onSubmit, onCancel }: ProductFormProps) {
  const [name, setName] = useState(product?.name ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [stock, setStock] = useState(product ? String(product.stock) : '0');
  const [image, setImage] = useState<ImageChange>();
  const [preview, setPreview] = useState('');
  const [imageError, setImageError] = useState('');
  const [checking, setChecking] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!image) return;
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  function changeImage(next: ImageChange) {
    setImageError('');
    setChecking(false);
    setPreview('');
    setImage(next);
    if (!next) {
      if (fileInput.current) fileInput.current.value = '';
    } else if (!IMAGE_TYPES.includes(next.type) || !next.size || next.size > 2 * 1024 * 1024) {
      setImageError('Válassz legfeljebb 2 MiB méretű JPEG, PNG vagy WebP képet.');
    } else {
      setChecking(true);
    }
  }

  const isEditing = product !== null;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (checking || imageError || isSaving) return;
    if (image === null && !window.confirm('Biztosan törlöd a termékképet?')) return;
    onSubmit({
      name: name.trim(),
      description: description.trim() || null,
      price: Number(price),
      stock: Number(stock),
    }, image);
  }

  return (
    <form className="card card-body mb-4" onSubmit={handleSubmit}>
      <h2 className="h5 mb-3">{isEditing ? `Termék szerkesztése (#${product.id})` : 'Új termék'}</h2>

      <fieldset className="row g-3" disabled={isSaving}>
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
            inputMode="decimal"
            className="form-control"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            required
            min={0}
            step="0.01"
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
        <div className="col-12 d-flex flex-wrap gap-3 align-items-center">
          {preview && !imageError ? (
            <img key={preview} src={preview} alt="Az új termékkép előnézete" width={112} height={112}
              className="border object-fit-contain" onLoad={() => setChecking(false)}
              onError={() => {
                setChecking(false);
                setImageError('A kép nem olvasható. Válassz másik fájlt.');
              }} />
          ) : product?.imageType && image !== null ? (
            <ProductImage id={product.id} name={product.name} imageType={product.imageType} size={112} eager />
          ) : null}
          <div className="flex-grow-1">
            <label htmlFor="product-image" className="form-label">
              {product?.imageType ? 'Termékkép cseréje' : 'Termékkép (opcionális)'}
            </label>
            <input id="product-image" type="file" className="form-control" ref={fileInput}
              accept={IMAGE_TYPES.join(',')} aria-describedby="product-image-help"
              onChange={(event) => changeImage(event.target.files?.[0])} />
            <div className="form-text" id="product-image-help">JPEG, PNG vagy WebP, legfeljebb 2 MiB.</div>
            {imageError && <p className="text-danger mb-0" role="alert">{imageError}</p>}
            {image === null && <p className="text-danger mb-0" role="status">A kép mentéskor törlődik.</p>}
            {image !== undefined ? (
              <button type="button" className="btn btn-sm btn-outline-secondary mt-2" onClick={() => changeImage(undefined)}>
                Képmódosítás visszavonása
              </button>
            ) : product?.imageType && (
              <button type="button" className="btn btn-sm btn-outline-danger mt-2" onClick={() => changeImage(null)}>
                Kép törlése
              </button>
            )}
          </div>
        </div>
      </fieldset>

      <div className="d-flex gap-2 mt-3">
        <button type="submit" className="btn btn-primary" disabled={isSaving || checking || !!imageError}>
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
