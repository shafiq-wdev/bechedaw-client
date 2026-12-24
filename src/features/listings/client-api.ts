import { apiRequest } from '@/lib/api/client';
import { getToken, refreshToken } from '@/lib/auth/token-store';
import type { PaginationMeta } from '@/types/common';
import type { ListingDetailDto } from '@/types/listing';
import type { ListingReviewsResult, ReviewDto } from '@/types/review';

export interface ListingReviewsQuery {
  readonly sort?: 'newest' | 'oldest';
  readonly page?: number;
  readonly limit?: number;
}

/**
 * Resolve the current JWT without triggering redirects on failure. Public
 * listing reads tolerate a missing or stale token and fall back to the
 * anonymous view on the server.
 */
async function getOptionalToken(): Promise<string | null> {
  const existing = getToken();
  if (existing !== null) {
    return existing;
  }
  return refreshToken();
}

/**
 * Viewer-aware listing detail (`GET /listings/:id`). Used from the browser
 * after session resolution so `canBuy`, `isInWishlist` and owner/admin
 * previews are accurate without risking a login redirect for guests.
 */
export async function getListingDetail(
  listingId: string,
  options: { readonly authenticated?: boolean; readonly signal?: AbortSignal } = {},
): Promise<ListingDetailDto> {
  const headers = new Headers();
  if (options.authenticated === true) {
    const token = await getOptionalToken();
    if (token !== null) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await apiRequest<ListingDetailDto>(
    `/listings/${encodeURIComponent(listingId)}`,
    {
      method: 'GET',
      auth: false,
      headers,
      signal: options.signal,
    },
  );
  return response.data;
}

/** Public buyer reviews and rating summary for a listing. */
export async function getListingReviews(
  listingId: string,
  query: ListingReviewsQuery = {},
  signal?: AbortSignal,
): Promise<ListingReviewsResult> {
  const response = await apiRequest<ReviewDto[], ListingReviewsResult['meta']>(
    `/listings/${encodeURIComponent(listingId)}/reviews`,
    {
      method: 'GET',
      auth: false,
      query: {
        sort: query.sort,
        page: query.page,
        limit: query.limit,
      },
      signal,
    },
  );

  return {
    data: response.data,
    meta: response.meta ?? {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      total: response.data.length,
      totalPages: response.data.length > 0 ? 1 : 0,
      summary: { average: 0, count: 0 },
    },
  };
}

/** Pagination metadata helper used by feature queries that consume list envelopes. */
export type { PaginationMeta };
