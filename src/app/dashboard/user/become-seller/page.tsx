import type { Metadata } from 'next';
import { BecomeSellerView } from '@/features/seller/components/become-seller-view';

export const metadata: Metadata = {
  title: 'Become a Seller',
  description: 'Apply to open a seller account on Bechedaw.com.',
};

export default function BecomeSellerPage() {
  return <BecomeSellerView />;
}

export const dynamic = 'force-dynamic';
