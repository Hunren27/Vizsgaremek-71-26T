import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { MainLayout } from '../components/layout/MainLayout';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ProductsPage } from '../pages/ProductsPage';
import { PATHS } from './paths';

const CrudTestPage = lazy(() => import('../pages/dev/CrudTestPage'));

export function AppRouter() {
  return (
    <Routes>
      <Route
        path={PATHS.devCrud}
        element={(
          <Suspense fallback={<main className="container py-4">Betöltés…</main>}>
            <CrudTestPage />
          </Suspense>
        )}
      />
      <Route element={<MainLayout />}>
        <Route path={PATHS.home} element={<HomePage />} />
        <Route path={PATHS.products} element={<ProductsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
