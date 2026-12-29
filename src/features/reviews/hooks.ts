'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dashboardKeys } from '@/features/dashboard/hooks';
import { orderKeys } from '@/features/orders/hooks';
import type { CreateReviewInput } from '@/types/review';
import { createReview, getMyReviews, type MyReviewsQuery } from './api';

function normalizeMyReviewsQuery(query: MyReviewsQuery): Required<MyReviewsQuery> {
  return {
    sort: query.sort ?? 'newest',
    page: query.page ?? 1,
    limit: query.limit ?? 10,
  };
}

export const reviewKeys = {
  all: ['reviews'] as const,
  mineAll: () => [...reviewKeys.all, 'mine'] as const,
  mine: (query: Required<MyReviewsQuery>) => [...reviewKeys.mineAll(), query] as const,
};

export function useMyReviews(query: MyReviewsQuery = {}) {
  const normalized = normalizeMyReviewsQuery(query);

  return useQuery({
    queryKey: reviewKeys.mine(normalized),
    queryFn: ({ signal }) => getMyReviews(normalized, signal),
    placeholderData: keepPreviousData,
  });
}

export function useCreateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateReviewInput) => createReview(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: reviewKeys.mineAll() });
      void queryClient.invalidateQueries({ queryKey: orderKeys.all });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.userOverview() });
      void queryClient.invalidateQueries({ queryKey: ['listings', 'reviews'] });
    },
  });
}
