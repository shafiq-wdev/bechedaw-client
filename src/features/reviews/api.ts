import { apiClient } from '@/lib/api/client';
import type { PaginationMeta } from '@/types/common';
import type { CreateReviewInput, MyReviewDto, ReviewDto } from '@/types/review';

export interface MyReviewsQuery {
  readonly sort?: 'newest' | 'oldest';
  readonly page?: number;
  readonly limit?: number;
}

export interface MyReviewsResult {
  readonly data: readonly MyReviewDto[];
  readonly meta: PaginationMeta;
}

/** List the signed-in buyer's submitted reviews. */
export async function getMyReviews(
  query: MyReviewsQuery = {},
  signal?: AbortSignal,
): Promise<MyReviewsResult> {
  const response = await apiClient.get<MyReviewDto[], PaginationMeta>('/reviews/mine', {
    query: {
      sort: query.sort,
      page: query.page,
      limit: query.limit,
    },
    signal,
  });

  const data = response.data;
  return {
    data,
    meta: response.meta ?? {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      total: data.length,
      totalPages: data.length > 0 ? 1 : 0,
    },
  };
}

/** Submit a review for a delivered, not-yet-reviewed order. */
export async function createReview(input: CreateReviewInput): Promise<ReviewDto> {
  const response = await apiClient.post<ReviewDto, unknown, CreateReviewInput>('/reviews', input);
  return response.data;
}
