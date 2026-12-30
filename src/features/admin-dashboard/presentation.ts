import type { BadgeProps } from '@/components/ui/badge';
import { formatListingCondition } from '@/features/listings/mappers';
import {
  ORDER_PAYMENT_STATUS_LABELS,
  ORDER_STATUS_LABELS,
  formatOrderReference,
} from '@/features/orders/presentation';
import type { AdminListingSort, AdminSellerSort, AdminSellerStatus, AdminUserSort } from '@/types/admin';
import type { ListingCondition, ListingStatus } from '@/types/listing';
import type { OrderPaymentStatus, OrderStatus } from '@/types/order';

type BadgeVariant = NonNullable<BadgeProps['variant']>;

export const ADMIN_USER_SORT_OPTIONS: readonly {
  readonly value: AdminUserSort;
  readonly label: string;
}[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name', label: 'Name (A–Z)' },
];

export const ADMIN_SELLER_SORT_OPTIONS: readonly {
  readonly value: AdminSellerSort;
  readonly label: string;
}[] = ADMIN_USER_SORT_OPTIONS;

export const ADMIN_LISTING_SORT_OPTIONS: readonly {
  readonly value: AdminListingSort;
  readonly label: string;
}[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'views', label: 'Most viewed' },
];

export const ADMIN_SELLER_STATUS_LABELS: Record<AdminSellerStatus, string> = {
  pending: 'Pending approval',
  approved: 'Approved',
  rejected: 'Rejected',
};

export const ADMIN_SELLER_STATUS_VARIANTS: Record<AdminSellerStatus, BadgeVariant> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'outline',
};

export const ADMIN_SELLER_STATUS_OPTIONS: readonly {
  readonly value: AdminSellerStatus;
  readonly label: string;
}[] = (['pending', 'approved', 'rejected'] as const).map((value) => ({
  value,
  label: ADMIN_SELLER_STATUS_LABELS[value],
}));

export function getAdminSellerStatusLabel(status: AdminSellerStatus | null): string {
  return status === null ? 'Not a seller' : ADMIN_SELLER_STATUS_LABELS[status];
}

export function getAdminSellerStatusVariant(status: AdminSellerStatus | null): BadgeVariant {
  return status === null ? 'muted' : ADMIN_SELLER_STATUS_VARIANTS[status];
}

export const ADMIN_LISTING_STATUS_LABELS: Record<ListingStatus, string> = {
  pending: 'Pending review',
  approved: 'Approved',
  active: 'Active',
  rejected: 'Rejected',
  sold: 'Sold',
};

export const ADMIN_LISTING_STATUS_VARIANTS: Record<ListingStatus, BadgeVariant> = {
  pending: 'warning',
  approved: 'success',
  active: 'success',
  rejected: 'outline',
  sold: 'muted',
};

export const ADMIN_LISTING_STATUS_OPTIONS: readonly {
  readonly value: ListingStatus;
  readonly label: string;
}[] = (['pending', 'approved', 'active', 'rejected', 'sold'] as const).map((value) => ({
  value,
  label: ADMIN_LISTING_STATUS_LABELS[value],
}));

const CONDITION_LABELS: Record<ListingCondition, string> = {
  new: 'New',
  'like-new': 'Like new',
  used: 'Used',
  refurbished: 'Refurbished',
};

export function formatAdminCondition(condition: ListingCondition): string {
  return CONDITION_LABELS[condition] ?? formatListingCondition(condition);
}

export const ADMIN_ORDER_STATUS_LABELS = ORDER_STATUS_LABELS;
export const ADMIN_ORDER_PAYMENT_LABELS = ORDER_PAYMENT_STATUS_LABELS;

export const ADMIN_TRANSACTION_METHOD_LABELS: Record<string, string> = {
  card: 'Credit/Debit Card',
  bank_transfer: 'Bank Transfer',
  cash: 'Cash',
  stripe: 'Stripe',
  refund: 'Refund',
  other: 'Other',
};

export function getAdminTransactionMethodLabel(method: string): string {
  return ADMIN_TRANSACTION_METHOD_LABELS[method] || method;
}

export const ORDER_STATUS_VARIANTS: Record<OrderStatus, BadgeVariant> = {
  pending: 'warning',
  confirmed: 'accent',
  shipped: 'accent',
  delivered: 'success',
  cancelled: 'outline',
  refunded: 'muted',
};

export const ORDER_PAYMENT_STATUS_VARIANTS: Record<OrderPaymentStatus, BadgeVariant> = {
  unpaid: 'warning',
  paid: 'success',
  failed: 'outline',
  refunded: 'muted',
};

export function formatAdminOrderReference(orderId: string): string {
  const reference = formatOrderReference(orderId);
  return reference === 'Order' ? 'Order' : reference;
}

export const ADMIN_ROLE_LABELS: Record<'admin' | 'user' | 'seller', string> = {
  admin: 'Admin',
  user: 'Buyer',
  seller: 'Seller',
};

export function isPublicAdminListingStatus(status: ListingStatus): boolean {
  return status === 'approved' || status === 'active';
}
