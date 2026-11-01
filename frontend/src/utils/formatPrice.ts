const priceFormatter = new Intl.NumberFormat('hu-HU', {
  style: 'currency',
  currency: 'HUF',
  maximumFractionDigits: 0,
});

/** 12990 -> "12 990 Ft" */
export function formatPrice(price: number): string {
  return priceFormatter.format(price);
}
