import { Route, Routes } from 'react-router';
import { MainLayout } from '../components/layout/MainLayout';
import { CheckoutPage } from '../pages/CheckoutPage';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';
import { ProductsPage } from '../pages/ProductsPage';
import { ShopPage } from '../pages/ShopPage';
import { PATHS } from './paths';

export function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path={PATHS.home} element={<HomePage />} />
        <Route path={PATHS.shop} element={<ShopPage />} />
        <Route path={PATHS.productDetails} element={<ProductDetailsPage />} />
        <Route path={PATHS.checkout} element={<CheckoutPage />} />
        <Route path={PATHS.products} element={<ProductsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
