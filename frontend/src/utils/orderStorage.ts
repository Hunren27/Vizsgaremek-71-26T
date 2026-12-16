import type { Order, OrderStatus } from '../models/Order';

const ORDERS_STORAGE_KEY = 'webshop_orders_v1';

// Összes tárolt rendelés lekérése
export function getStoredOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch {
    return [];
  }
}

// Legacy admin prototype only. Storefront orders are persisted through the API.
export function updateStoredOrderStatus(orderId: string, status: OrderStatus): void {
  const updated = getStoredOrders().map((order) =>
    order.id === orderId ? { ...order, status } : order
  );
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
}
