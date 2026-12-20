import type { LocalOrder } from '../types/eatersive';

export const ORDERS_STORAGE_KEY = 'eatersive-whatsapp-orders';

/** ORD-YYMMDD-XXXX, contoh: ORD-261220-A1B2 */
export function createOrderId(): string {
  const date = new Date();
  const stamp = `${String(date.getFullYear()).slice(2)}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ORD-${stamp}-${random}`;
}

function isLocalOrder(value: unknown): value is LocalOrder {
  if (!value || typeof value !== 'object') return false;
  const order = value as Partial<LocalOrder>;
  return (
    typeof order.orderId === 'string' &&
    typeof order.createdAt === 'string' &&
    typeof order.total === 'number' &&
    Array.isArray(order.items) &&
    Boolean(order.address) &&
    typeof order.address === 'object'
  );
}

/** Semua pesanan lokal, terbaru lebih dulu. */
export function readOrders(): LocalOrder[] {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isLocalOrder);
  } catch {
    return [];
  }
}

export function findOrder(orderId: string): LocalOrder | null {
  return readOrders().find((order) => order.orderId === orderId) ?? null;
}

export function latestOrder(): LocalOrder | null {
  return readOrders()[0] ?? null;
}

export function saveOrder(order: LocalOrder): void {
  const orders = readOrders().filter((item) => item.orderId !== order.orderId);
  window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([order, ...orders]));
}
