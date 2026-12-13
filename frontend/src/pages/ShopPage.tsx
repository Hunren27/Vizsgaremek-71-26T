import { useCallback, useEffect, useMemo, useState } from 'react';
import { productService } from '../api';
import { ErrorAlert } from '../components/common/ErrorAlert';
import { ProductCard } from '../components/product/ProductCard';
import type { Product } from '../models/Product';

type SortOption = 'default' | 'price-asc' | 'price-desc' | 'name-asc';

export function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<unknown>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('default');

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

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const maxPriceNum = maxPrice !== '' ? Number(maxPrice) : null;

    const result = products.filter((product) => {
      if (query && !product.name.toLowerCase().includes(query)) {
        return false;
      }
      if (onlyInStock && product.stock <= 0) {
        return false;
      }
      if (maxPriceNum !== null && !Number.isNaN(maxPriceNum) && product.price > maxPriceNum) {
        return false;
      }
      return true;
    });

    switch (sortBy) {
      case 'price-asc':
        return [...result].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...result].sort((a, b) => b.price - a.price);
      case 'name-asc':
        return [...result].sort((a, b) => a.name.localeCompare(b.name, 'hu'));
      default:
        return result;
    }
  }, [products, searchQuery, onlyInStock, maxPrice, sortBy]);

  function resetFilters() {
    setSearchQuery('');
    setOnlyInStock(false);
    setMaxPrice('');
    setSortBy('default');
  }

  return (
    <div className="container">
      {/* Oldalcím */}
      <div className="mb-4 pb-2 border-bottom">
        <h1 className="h2 fw-bold mb-1">Üzlet</h1>
        <p className="text-muted small mb-0">Válogatott kínálatunk</p>
      </div>

      <div className="row g-4">
        {/* Bal oldali szűrősáv */}
        <aside className="col-lg-3">
          <div className="p-3 bg-light border">
            <h2 className="h6 fw-bold text-uppercase mb-3">Szűrés</h2>

            <div className="mb-3">
              <label htmlFor="shop-search" className="form-label small fw-semibold">
                Keresés
              </label>
              <input
                id="shop-search"
                type="search"
                className="form-control form-control-sm rounded-0"
                placeholder="Termék neve..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="shop-max-price" className="form-label small fw-semibold">
                Maximum ár (Ft)
              </label>
              <input
                id="shop-max-price"
                type="number"
                min={0}
                className="form-control form-control-sm rounded-0"
                placeholder="pl. 10000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>

            <div className="form-check mb-3">
              <input
                id="shop-in-stock"
                type="checkbox"
                className="form-check-input rounded-0"
                checked={onlyInStock}
                onChange={(e) => setOnlyInStock(e.target.checked)}
              />
              <label htmlFor="shop-in-stock" className="form-check-label small">
                Csak készleten lévő termékek
              </label>
            </div>

            <button
              type="button"
              className="btn btn-outline-dark btn-sm w-100 rounded-0"
              onClick={resetFilters}
            >
              Szűrők törlése
            </button>
          </div>
        </aside>

        {/* Jobb oldali termékrács */}
        <section className="col-lg-9">
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <span className="text-muted small">
              {filteredProducts.length} termék megjelenítve
            </span>

            <div className="d-flex align-items-center gap-2">
              <label htmlFor="shop-sort" className="small text-muted text-nowrap">
                Rendezés:
              </label>
              <select
                id="shop-sort"
                className="form-select form-select-sm rounded-0"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
              >
                <option value="default">Alapértelmezett</option>
                <option value="price-asc">Ár szerint növekvő</option>
                <option value="price-desc">Ár szerint csökkenő</option>
                <option value="name-asc">Név szerint (A–Z)</option>
              </select>
            </div>
          </div>

          {loadError !== null && <ErrorAlert error={loadError} onRetry={loadProducts} />}

          {isLoading ? (
            <div className="text-center py-5">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Betöltés…</span>
              </div>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-5 bg-light border">
              <p className="mb-2 text-muted">Nincs a szűrésnek megfelelő termék.</p>
              <button
                type="button"
                className="btn btn-dark btn-sm rounded-0"
                onClick={resetFilters}
              >
                Összes termék mutatása
              </button>
            </div>
          ) : (
            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 g-4">
              {filteredProducts.map((product) => (
                <div className="col" key={product.id}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
