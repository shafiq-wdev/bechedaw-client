import type { Metadata } from 'next';
import { RoleDashboardPlaceholder } from '@/features/dashboard/components/role-dashboard-placeholder';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  description: 'Admin workspace on Bechedaw.com.',
};

export default function AdminDashboardPage() {
  return <RoleDashboardPlaceholder area="admin" />;
}

export const dynamic = 'force-dynamic';
