import type { Metadata } from 'next';
import { ReviewsListView } from '@/features/dashboard/components/reviews-list-view';

export const metadata: Metadata = {
  title: 'My Reviews',
  description: 'View the reviews you have submitted on Bechedaw.com.',
};

export default function UserReviewsPage() {
  return <ReviewsListView />;
}

export const dynamic = 'force-dynamic';
