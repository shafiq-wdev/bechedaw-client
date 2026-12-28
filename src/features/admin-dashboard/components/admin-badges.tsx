import { Star, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { AdminSellerStatus } from '@/types/admin';
import type { ListingStatus } from '@/types/listing';
import type { OrderPaymentStatus, OrderStatus } from '@/types/order';
import {
  ADMIN_LISTING_STATUS_LABELS,
  ADMIN_LISTING_STATUS_VARIANTS,
  ADMIN_ORDER_PAYMENT_LABELS,
  ADMIN_ORDER_STATUS_LABELS,
  ADMIN_ROLE_LABELS,
  ADMIN_SELLER_STATUS_LABELS,
  ADMIN_SELLER_STATUS_VARIANTS,
  ORDER_PAYMENT_STATUS_VARIANTS,
  ORDER_STATUS_VARIANTS,
} from '../presentation';

export function AdminListingStatusBadge({ status }: { readonly status: ListingStatus }) {
  return <Badge variant={ADMIN_LISTING_STATUS_VARIANTS[status]}>{ADMIN_LISTING_STATUS_LABELS[status]}</Badge>;
}

export function AdminSellerStatusBadge({
  status,
}: {
  readonly status: AdminSellerStatus | null;
}) {
  if (status === null) {
    return <Badge variant="muted">Not a seller</Badge>;
  }
  return <Badge variant={ADMIN_SELLER_STATUS_VARIANTS[status]}>{ADMIN_SELLER_STATUS_LABELS[status]}</Badge>;
}

export function AdminFeaturedBadge({ isFeatured }: { readonly isFeatured: boolean }) {
  if (!isFeatured) {
    return null;
  }
  return (
    <Badge variant="accent">
      <Star aria-hidden="true" />
      Featured
    </Badge>
  );
}

export function AdminRemovedBadge() {
  return (
    <Badge variant="outline">
      <Trash2 aria-hidden="true" />
      Removed
    </Badge>
  );
}

export function AdminAccountStatusBadge({ isBanned }: { readonly isBanned: boolean }) {
  return isBanned ? <Badge variant="outline">Banned</Badge> : <Badge variant="success">Active</Badge>;
}

export function AdminRoleBadge({ role }: { readonly role: 'admin' | 'user' | 'seller' }) {
  return <Badge variant="secondary">{ADMIN_ROLE_LABELS[role]}</Badge>;
}

export function AdminOrderStatusBadge({ status }: { readonly status: OrderStatus }) {
  return <Badge variant={ORDER_STATUS_VARIANTS[status]}>{ADMIN_ORDER_STATUS_LABELS[status]}</Badge>;
}

export function AdminPaymentStatusBadge({
  paymentStatus,
}: {
  readonly paymentStatus: OrderPaymentStatus;
}) {
  return (
    <Badge variant={ORDER_PAYMENT_STATUS_VARIANTS[paymentStatus]}>
      {ADMIN_ORDER_PAYMENT_LABELS[paymentStatus]}
    </Badge>
  );
}
