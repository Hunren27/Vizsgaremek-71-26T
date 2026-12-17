import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { productService } from '../api';
import { ProductCard } from '../components/product/ProductCard';
import type { Product } from '../models/Product';
import { PATHS } from '../router/paths';

export function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    productService
      .getAll()
      .then((data) => setFeaturedProducts(
        data.sort((a, b) => Number(!!b.imageType) - Number(!!a.imageType)).slice(0, 3)
      ))
      .catch(() => setFeaturedProducts([]))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div>
      {/* Hero nyitó szekció */}
      <section className="bg-light border-bottom py-5 mb-5">
        <div className="container py-md-4 text-center">
          <p className="text-uppercase small text-muted mb-2">Üdvözlünk a WebShopProjectben</p>
          <h1 className="display-5 fw-bold mb-3">Minőségi termékek, letisztult élmény</h1>
          <p className="lead text-secondary mx-auto mb-4" style={{ maxWidth: '600px' }}>
            Fedezd fel válogatott kínálatunkat, rendelj egyszerűen néhány kattintással.
            20 000 Ft-tól ingyenesen házhoz szállítjuk csomagodat.
          </p>
          <Link to={PATHS.shop} className="btn btn-dark rounded-0 px-5 py-3 fw-semibold">
            Irány az üzlet
          </Link>
        </div>
      </section>

      {/* Kiemelt termékek */}
      <section className="container mb-5">
        <div className="d-flex justify-content-between align-items-end mb-4 pb-2 border-bottom">
          <div>
            <h2 className="h4 fw-bold mb-1">Kiemelt ajánlataink</h2>
            <p className="text-muted small mb-0">Válogatás aktuális készletünkből</p>
          </div>
          <Link to={PATHS.shop} className="text-dark small fw-semibold text-decoration-none">
            Összes termék &rarr;
          </Link>
        </div>

        {isLoading ? (
          <div className="text-center py-4">
            <div className="spinner-border spinner-border-sm" role="status">
              <span className="visually-hidden">Betöltés…</span>
            </div>
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="row row-cols-1 row-cols-md-3 g-4">
            {featuredProducts.map((product) => (
              <div className="col" key={product.id}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted text-center py-4">
            Jelenleg nincsenek megjeleníthető kiemelt termékek.
          </p>
        )}
      </section>

      {/* Előnyök sáv */}
      <section className="container">
        <div className="row g-4 border-top pt-4 text-center">
          <div className="col-md-4">
            <h3 className="h6 fw-bold text-uppercase">Ingyenes szállítás</h3>
            <p className="text-muted small mb-0">20 000 Ft-tól díjmentes.</p>
          </div>
          <div className="col-md-4">
            <h3 className="h6 fw-bold text-uppercase">Gyors feldolgozás</h3>
            <p className="text-muted small mb-0">Raktáron lévő termékeinket azonnal csomagoljuk.</p>
          </div>
          <div className="col-md-4">
            <h3 className="h6 fw-bold text-uppercase">Rugalmas fizetés</h3>
            <p className="text-muted small mb-0">Online bankkártyával vagy utánvéttel is fizethetsz.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
