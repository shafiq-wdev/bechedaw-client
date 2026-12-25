import type { Metadata } from 'next';
import { SellerProfileView } from '@/features/seller-dashboard/components/profile-view';

export const metadata: Metadata = {
  title: 'Seller Profile',
  description: 'Manage your seller shop details and contact information on Bechedaw.com.',
};

export default function SellerProfilePage() {
  return <SellerProfileView />;
}

export const dynamic = 'force-dynamic';
