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

// Új rendelés mentése a lista elejére
export function saveStoredOrder(order: Order): void {
  const existing = getStoredOrders();
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([order, ...existing]));
}

// Rendelés állapotának módosítása (később az admin felülethez is jól jön)
export function updateStoredOrderStatus(orderId: string, status: OrderStatus): void {
  const updated = getStoredOrders().map((order) =>
    order.id === orderId ? { ...order, status } : order
  );
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
}
