import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SellerListingForm } from '@/features/seller-dashboard/components/listing-form';

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

interface EditListingPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: 'Edit Listing',
  description: 'Update a listing in your Bechedaw.com shop.',
};

export default async function SellerEditListingPage({ params }: EditListingPageProps) {
  const { id } = await params;
  if (!OBJECT_ID_PATTERN.test(id)) {
    notFound();
  }
  return <SellerListingForm mode="edit" listingId={id} />;
}

export const dynamic = 'force-dynamic';
