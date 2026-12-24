import type { Metadata } from 'next';
import { UserOverview } from '@/features/dashboard/components/user-overview';

export const metadata: Metadata = {
  title: 'Buyer Dashboard',
  description: 'Track your orders, reviews and saved finds on Bechedaw.com.',
};

export default function UserDashboardPage() {
  return <UserOverview />;
}

export const dynamic = 'force-dynamic';
