import type { Metadata } from 'next';
import { AdminUsersView } from '@/features/admin-dashboard/components/users-view';

export const metadata: Metadata = {
  title: 'Manage Users',
  description: 'Search and manage buyer accounts on Bechedaw.com.',
};

export default function AdminUsersPage() {
  return <AdminUsersView />;
}

export const dynamic = 'force-dynamic';
