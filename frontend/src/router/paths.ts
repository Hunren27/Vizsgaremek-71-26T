export const PATHS = {
  home: '/',
  shop: '/uzlet',
  productDetails: '/uzlet/:id',
  checkout: '/penztar',
  login: '/bejelentkezes',
  adminProducts: '/admin/products',
} as const;

export function getProductDetailsPath(id: number | string) {
  return `/uzlet/${id}`;
}
