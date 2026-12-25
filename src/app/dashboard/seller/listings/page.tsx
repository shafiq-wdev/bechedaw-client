import type { Metadata } from 'next';
import { SellerListingsView } from '@/features/seller-dashboard/components/listings-view';

export const metadata: Metadata = {
  title: 'My Listings',
  description: 'Manage your seller listings on Bechedaw.com.',
};

export default function SellerListingsPage() {
  return <SellerListingsView />;
}

export const dynamic = 'force-dynamic';
