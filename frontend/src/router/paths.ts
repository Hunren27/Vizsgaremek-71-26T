export const PATHS = {
  home: '/',
  shop: '/uzlet',
  productDetails: '/uzlet/:id',
  checkout: '/penztar',
  login: '/bejelentkezes',
  account: '/fiokom',
  adminProducts: '/admin/products',
  adminOrders: '/admin/orders',
  adminUsers: '/admin/users',
  devCrud: '/dev/crud',
} as const;

export function getProductDetailsPath(id: number | string) {
  return `/uzlet/${id}`;
}
