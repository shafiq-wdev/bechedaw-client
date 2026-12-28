import type { Metadata } from 'next';
import { AdminCategoriesView } from '@/features/admin-dashboard/components/categories-view';

export const metadata: Metadata = {
  title: 'Manage Categories',
  description: 'Create and organise marketplace categories on Bechedaw.com.',
};

export default function AdminCategoriesPage() {
  return <AdminCategoriesView />;
}

export const dynamic = 'force-dynamic';
