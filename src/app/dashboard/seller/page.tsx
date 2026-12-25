import type { Metadata } from 'next';
import { SellerOverview } from '@/features/seller-dashboard/components/overview';

export const metadata: Metadata = {
  title: 'Seller Dashboard',
  description: 'Manage your listings, sales and orders on Bechedaw.com.',
};

export default function SellerDashboardPage() {
  return <SellerOverview />;
}

export const dynamic = 'force-dynamic';
