import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ListingDetailView } from '@/features/listings/components/listing-detail-view';

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

interface ListingDetailPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: 'Listing Details',
  description:
    'Explore item details, seller information and buyer reviews on Bechedaw.com before placing an order.',
};

export const dynamic = 'force-dynamic';

export default async function ListingDetailPage({ params }: ListingDetailPageProps) {
  const { id } = await params;
  if (!OBJECT_ID_PATTERN.test(id)) {
    notFound();
  }
  return <ListingDetailView listingId={id} />;
}
