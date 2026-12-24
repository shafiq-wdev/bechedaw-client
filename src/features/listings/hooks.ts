'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getListingDetail, getListingReviews, type ListingReviewsQuery } from './client-api';

export const listingKeys = {
  all: ['listings'] as const,
  detail: (listingId: string, viewerKey: string) =>
    [...listingKeys.all, 'detail', listingId, viewerKey] as const,
  reviews: (listingId: string, query: Required<ListingReviewsQuery>) =>
    [...listingKeys.all, 'reviews', listingId, query.sort, query.page, query.limit] as const,
};

interface UseListingDetailOptions {
  /** Wait for the session check before fetching the viewer-aware DTO. */
  readonly enabled?: boolean;
  /** Send the current JWT when the viewer is signed in. */
  readonly authenticated?: boolean;
  /** Changes whenever the viewer's identity/role changes. */
  readonly viewerKey?: string;
}

export function useListingDetail(listingId: string, options: UseListingDetailOptions = {}) {
  const { enabled = true, authenticated = false, viewerKey = 'guest' } = options;

  return useQuery({
    queryKey: listingKeys.detail(listingId, viewerKey),
    queryFn: ({ signal }) => getListingDetail(listingId, { authenticated, signal }),
    enabled: enabled && listingId.length > 0,
    // A short freshness window avoids extra view increments on quick remounts.
    staleTime: 30_000,
  });
}

export function useListingReviews(
  listingId: string,
  query: ListingReviewsQuery = {},
  options: { readonly enabled?: boolean } = {},
) {
  const normalized: Required<ListingReviewsQuery> = {
    sort: query.sort ?? 'newest',
    page: query.page ?? 1,
    limit: query.limit ?? 5,
  };

  return useQuery({
    queryKey: listingKeys.reviews(listingId, normalized),
    queryFn: ({ signal }) => getListingReviews(listingId, normalized, signal),
    enabled: (options.enabled ?? true) && listingId.length > 0,
    placeholderData: keepPreviousData,
  });
}
