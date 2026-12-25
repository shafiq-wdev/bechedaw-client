import type { BadgeProps } from '@/components/ui/badge';
import type { ListingCondition, ListingStatus } from '@/types/listing';
import type { OrderPaymentStatus, OrderStatus } from '@/types/order';
import { formatListingCondition } from '@/features/listings/mappers';

export const SELLER_LISTING_STATUS_LABELS: Record<ListingStatus, string> = {
  pending: 'Pending review',
  approved: 'Approved',
  active: 'Active',
  rejected: 'Rejected',
  sold: 'Sold',
};

export const SELLER_LISTING_STATUS_VARIANTS: Record<
  ListingStatus,
  NonNullable<BadgeProps['variant']>
> = {
  pending: 'warning',
  approved: 'success',
  active: 'success',
  rejected: 'outline',
  sold: 'muted',
};

export const SELLER_LISTING_STATUS_OPTIONS: readonly {
  readonly value: ListingStatus;
  readonly label: string;
}[] = (['pending', 'approved', 'active', 'rejected', 'sold'] as const).map((value) => ({
  value,
  label: SELLER_LISTING_STATUS_LABELS[value],
}));

export const SELLER_LISTING_SORT_OPTIONS: readonly {
  readonly value: 'newest' | 'oldest' | 'price_asc' | 'price_desc' | 'views';
  readonly label: string;
}[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'views', label: 'Most viewed' },
];

export const SELLER_LISTING_CONDITION_OPTIONS: readonly {
  readonly value: ListingCondition;
  readonly label: string;
}[] = (['new', 'like-new', 'used', 'refurbished'] as const).map((value) => ({
  value,
  label: formatListingCondition(value),
}));

/** Whether a listing's current status is publicly visible to buyers. */
export function isPublicSellerListingStatus(status: ListingStatus): boolean {
  return status === 'approved' || status === 'active';
}

export const SELLER_ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

export const SELLER_ORDER_PAYMENT_LABELS: Record<OrderPaymentStatus, string> = {
  unpaid: 'Unpaid',
  paid: 'Paid',
  failed: 'Failed',
  refunded: 'Refunded',
};

/** Human-friendly seller order reference. */
export function formatSellerOrderReference(orderId: string): string {
  const trimmed = orderId.trim();
  if (trimmed.length === 0) {
    return 'Sale';
  }
  return `#${trimmed.slice(-8).toUpperCase()}`;
}
