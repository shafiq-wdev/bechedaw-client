import type { Metadata } from 'next';
import { AdminSellersView } from '@/features/admin-dashboard/components/sellers-view';

export const metadata: Metadata = {
  title: 'Manage Sellers',
  description: 'Review, approve and manage seller accounts on Bechedaw.com.',
};

export default function AdminSellersPage() {
  return <AdminSellersView />;
}

export const dynamic = 'force-dynamic';
