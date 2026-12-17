import { useCallback, useEffect, useState } from 'react';
import { productService } from '../api';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { ProductForm, type ImageChange } from '../components/product/ProductForm';
import { ProductTable } from '../components/product/ProductTable';
import type { Product, ProductInput } from '../models/Product';
import { Link } from 'react-router';
import { PATHS } from '../router/paths';

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [saveError, setSaveError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [formVersion, setFormVersion] = useState(0);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      setProducts(await productService.getAll());
      setLoadError(null);
    } catch (error) {
      setLoadError(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  function startEditing(product: Product) {
    setSaveError(null);
    setImageFailed(false);
    setFormVersion((version) => version + 1);
    setEditing(product);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEditing() {
    setSaveError(null);
    setImageFailed(false);
    setFormVersion((version) => version + 1);
    setEditing(null);
  }

  async function handleSubmit(input: ProductInput, image: ImageChange) {
    setIsSaving(true);
    setSaveError(null);
    setImageFailed(false);
    try {
      const saved = editing
        ? await productService.update(editing.id, input)
        : await productService.create(input);
      try {
        if (image) await productService.uploadImage(saved.id, image);
        else if (image === null && saved.imageType) await productService.removeImage(saved.id);
      } catch (error) {
        // Keep the selected file and saved ID so retrying never creates a second product.
        setEditing(saved);
        setImageFailed(true);
        setSaveError(error);
        await loadProducts();
        return;
      }
      cancelEditing();
      await loadProducts();
    } catch (error) {
      setSaveError(error);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(`Biztosan törlöd ezt a terméket: ${product.name}?`)) {
      return;
    }
    try {
      setIsSaving(true);
      await productService.remove(product.id);
      if (editing?.id === product.id) {
        cancelEditing();
      }
      await loadProducts();
    } catch (error) {
      setLoadError(error);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="container">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-2 border-bottom gap-2">
        <div>
          <h1 className="h2 fw-bold mb-1">Admin – Termékek kezelése</h1>
          <p className="text-muted small mb-0">Kínálat bővítése, szerkesztése és törlése</p>
        </div>

        <div className="d-flex gap-2">
          <Link to={PATHS.adminProducts} className="btn btn-dark btn-sm rounded-0">
            Termékek
          </Link>
          <Link to={PATHS.adminOrders} className="btn btn-outline-dark btn-sm rounded-0">
            Rendelések
          </Link>
          <Link to={PATHS.adminUsers} className="btn btn-outline-dark btn-sm rounded-0">
            Felhasználók
          </Link>
        </div>
      </div>

      {imageFailed && <p role="alert" className="alert alert-warning">
        A termék adatai elmentve, de a képmódosítás nem sikerült. Próbáld újra a mentést.
      </p>}
      {saveError !== null && <ErrorAlert error={saveError} />}

      <ProductForm
        key={formVersion}
        product={editing}
        isSaving={isSaving}
        onSubmit={handleSubmit}
        onCancel={cancelEditing}
      />

      {loadError !== null && <ErrorAlert error={loadError} onRetry={loadProducts} />}
      {isLoading ? (
        <div className="text-center py-5">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Betöltés…</span>
          </div>
        </div>
      ) : (
        <ProductTable products={products} disabled={isSaving} onEdit={startEditing} onDelete={handleDelete} />
      )}
    </div>
  );
}
