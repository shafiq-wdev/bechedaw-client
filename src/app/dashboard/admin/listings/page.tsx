import type { Metadata } from 'next';
import { AdminListingsView } from '@/features/admin-dashboard/components/listings-view';

export const metadata: Metadata = {
  title: 'Manage Listings',
  description: 'Moderate marketplace listings on Bechedaw.com.',
};

export default function AdminListingsPage() {
  return <AdminListingsView />;
}

export const dynamic = 'force-dynamic';
