import { Badge, type BadgeProps } from '@/components/ui/badge';
import type { OrderPaymentStatus, OrderStatus } from '@/types/order';
import { ORDER_PAYMENT_STATUS_LABELS, ORDER_STATUS_LABELS } from '../presentation';

const ORDER_STATUS_VARIANTS: Record<OrderStatus, NonNullable<BadgeProps['variant']>> = {
  pending: 'warning',
  confirmed: 'accent',
  shipped: 'secondary',
  delivered: 'success',
  cancelled: 'muted',
  refunded: 'outline',
};

const PAYMENT_STATUS_VARIANTS: Record<OrderPaymentStatus, NonNullable<BadgeProps['variant']>> = {
  unpaid: 'warning',
  paid: 'success',
  failed: 'outline',
  refunded: 'muted',
};

export const ORDER_STATUS_OPTIONS: readonly {
  readonly value: OrderStatus;
  readonly label: string;
}[] = (Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((value) => ({
  value,
  label: ORDER_STATUS_LABELS[value],
}));

export const ORDER_PAYMENT_STATUS_OPTIONS: readonly {
  readonly value: OrderPaymentStatus;
  readonly label: string;
}[] = (Object.keys(ORDER_PAYMENT_STATUS_LABELS) as OrderPaymentStatus[]).map((value) => ({
  value,
  label: ORDER_PAYMENT_STATUS_LABELS[value],
}));

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={ORDER_STATUS_VARIANTS[status]}>{ORDER_STATUS_LABELS[status]}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: OrderPaymentStatus }) {
  return (
    <Badge variant={PAYMENT_STATUS_VARIANTS[status]}>{ORDER_PAYMENT_STATUS_LABELS[status]}</Badge>
  );
}
