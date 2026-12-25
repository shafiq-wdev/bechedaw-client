import { Badge } from '@/components/ui/badge';
import type { ListingStatus } from '@/types/listing';
import { SELLER_LISTING_STATUS_LABELS, SELLER_LISTING_STATUS_VARIANTS } from '../presentation';

export function SellerListingStatusBadge({ status }: { readonly status: ListingStatus }) {
  return (
    <Badge variant={SELLER_LISTING_STATUS_VARIANTS[status]}>
      {SELLER_LISTING_STATUS_LABELS[status]}
    </Badge>
  );
}
