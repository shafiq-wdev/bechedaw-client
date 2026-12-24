import { publicApiGet } from '@/lib/api/server';
import type { PaginationMeta } from '@/types/common';
import type { ListingCardDto, ProductCardData } from '@/types/listing';
import { toProductCardData } from './mappers';

/** Number of featured cards requested for the homepage grid (API max 24). */
export const FEATURED_LISTINGS_LIMIT = 8;

/** Default page size for the browse listings grid (API max 50). */
export const LISTINGS_PAGE_SIZE = 12;

export type ListingSortOption = 'newest' | 'price_asc' | 'price_desc' | 'popular';

export interface PublicListingsQuery {
  readonly q?: string;
  readonly category?: string;
  readonly minPrice?: number;
  readonly maxPrice?: number;
  readonly condition?: string;
  readonly location?: string;
  readonly sort?: ListingSortOption;
  readonly page?: number;
  readonly limit?: number;
}

export interface PublicListingsResult {
  readonly listings: ProductCardData[];
  readonly meta: PaginationMeta;
}

/**
 * Public, approved, featured listings for the homepage (HOME-05, HOME-06).
 * The backend filters `isFeatured: true` to publicly visible listings and
 * returns newest first, or an empty array when nothing is featured.
 */
export async function getFeaturedListings(): Promise<ProductCardData[]> {
  const response = await publicApiGet<ListingCardDto[]>('/listings/featured', {
    query: { limit: FEATURED_LISTINGS_LIMIT },
    revalidate: 120,
    tags: ['listings', 'featured-listings'],
  });
  return response.data.map(toProductCardData);
}

/**
 * Search, filter, sort and paginate public listings through `GET /listings`
 * (BROWSE-01–BROWSE-09). Every interaction is resolved by the backend query;
 * no client-side filtering of a preloaded list takes place.
 */
export async function getPublicListings(query: PublicListingsQuery): Promise<PublicListingsResult> {
  const searchQuery: Record<string, string | number | undefined> = {
    page: query.page ?? 1,
    limit: query.limit ?? LISTINGS_PAGE_SIZE,
    sort: query.sort,
    q: query.q,
    category: query.category,
    minPrice: query.minPrice,
    maxPrice: query.maxPrice,
    condition: query.condition,
    location: query.location,
  };

  const response = await publicApiGet<ListingCardDto[], PaginationMeta>('/listings', {
    query: searchQuery,
    revalidate: false,
    tags: ['listings'],
  });

  const meta = response.meta ?? {
    page: query.page ?? 1,
    limit: query.limit ?? LISTINGS_PAGE_SIZE,
    total: response.data.length,
    totalPages: response.data.length > 0 ? 1 : 0,
  };

  return {
    listings: response.data.map(toProductCardData),
    meta,
  };
}
