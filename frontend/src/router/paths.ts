// Every route path in one place - links use these constants, so a typo cannot break navigation.
export const PATHS = {
  home: '/',
  shop: '/uzlet',
  productDetails: '/uzlet/:id',
  checkout: '/penztar',
  products: '/products',
} as const;

export function getProductDetailsPath(id: number | string) {
  return `/uzlet/${id}`;
}
