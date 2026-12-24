import { ListingDetailSkeleton } from '@/features/listings/components/listing-detail-skeleton';

export default function ListingDetailLoading() {
  return (
    <div className="page-container section-y">
      <ListingDetailSkeleton />
    </div>
  );
}
