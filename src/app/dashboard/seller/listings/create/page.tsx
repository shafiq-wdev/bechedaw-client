import type { Metadata } from 'next';
import { SellerListingForm } from '@/features/seller-dashboard/components/listing-form';

export const metadata: Metadata = {
  title: 'Create Listing',
  description: 'Create a new listing for your Bechedaw.com shop.',
};

export default function SellerCreateListingPage() {
  return <SellerListingForm mode="create" />;
}

export const dynamic = 'force-dynamic';
