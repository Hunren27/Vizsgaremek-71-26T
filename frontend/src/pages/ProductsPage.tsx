import { useCallback, useEffect, useState } from 'react';
import { productService } from '../api';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { ProductForm } from '../components/product/ProductForm';
import { ProductTable } from '../components/product/ProductTable';
import type { Product, ProductInput } from '../models/Product';

// Skeleton CRUD page: list, create, edit and delete products through the REST API.
// In the full app this becomes the admin page /admin/products.
export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [saveError, setSaveError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  // Changing the form's key gives an empty form after a successful "create"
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
    setEditing(product);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEditing() {
    setSaveError(null);
    setEditing(null);
  }

  async function handleSubmit(input: ProductInput) {
    setIsSaving(true);
    setSaveError(null);
    try {
      if (editing) {
        await productService.update(editing.id, input);
      } else {
        await productService.create(input);
      }
      setEditing(null);
      setFormVersion((version) => version + 1);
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
      await productService.remove(product.id);
      if (editing?.id === product.id) {
        setEditing(null);
      }
      await loadProducts();
    } catch (error) {
      setLoadError(error);
    }
  }

  return (
    <>
      <h1 className="h3 mb-4">Termékek</h1>

      {saveError !== null && <ErrorAlert error={saveError} />}
      <ProductForm
        key={editing ? `edit-${editing.id}` : `new-${formVersion}`}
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
        <ProductTable products={products} onEdit={startEditing} onDelete={handleDelete} />
      )}
    </>
  );
}
