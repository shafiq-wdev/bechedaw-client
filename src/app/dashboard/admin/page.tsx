import type { Metadata } from 'next';
import { AdminOverview } from '@/features/admin-dashboard/components/admin-overview';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  description: 'Manage users, sellers, listings and categories on Bechedaw.com.',
};

export default function AdminDashboardPage() {
  return <AdminOverview />;
}

export const dynamic = 'force-dynamic';
