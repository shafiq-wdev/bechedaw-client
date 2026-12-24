import type { OrderPaymentStatus, OrderStatus } from '@/types/order';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

export const ORDER_PAYMENT_STATUS_LABELS: Record<OrderPaymentStatus, string> = {
  unpaid: 'Unpaid',
  paid: 'Paid',
  failed: 'Failed',
  refunded: 'Refunded',
};

/** Short, human-friendly order reference for dense tables and headings. */
export function formatOrderReference(orderId: string): string {
  const trimmed = orderId.trim();
  if (trimmed.length === 0) {
    return 'Order';
  }
  return `#${trimmed.slice(-8).toUpperCase()}`;
}
