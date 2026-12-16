import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { MainLayout } from '../components/layout/MainLayout';
import { AccountPage } from '../pages/AccountPage';
import { AdminOrdersPage } from '../pages/AdminOrdersPage';
import { AdminUsersPage } from '../pages/AdminUsersPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';
import { ProductsPage } from '../pages/ProductsPage';
import { ShopPage } from '../pages/ShopPage';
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
        <Route path={PATHS.shop} element={<ShopPage />} />
        <Route path={PATHS.productDetails} element={<ProductDetailsPage />} />
        <Route path={PATHS.checkout} element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path={PATHS.login} element={<LoginPage />} />
        <Route
          path={PATHS.account}
          element={
            <ProtectedRoute>
              <AccountPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={PATHS.adminProducts}
          element={
            <ProtectedRoute requireAdmin>
              <ProductsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={PATHS.adminOrders}
          element={
            <ProtectedRoute requireAdmin>
              <AdminOrdersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path={PATHS.adminUsers}
          element={
            <ProtectedRoute requireAdmin>
              <AdminUsersPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
