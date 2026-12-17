import type { Order } from '../models/Order';

const ORDERS_STORAGE_KEY = 'webshop_orders_v1';

// Only the demo user management page still uses local orders.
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
