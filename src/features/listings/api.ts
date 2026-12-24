import { publicApiGet } from '@/lib/api/server';
import type { ListingCardDto, ProductCardData } from '@/types/listing';
import { toProductCardData } from './mappers';

/** Number of featured cards requested for the homepage grid (API max 24). */
export const FEATURED_LISTINGS_LIMIT = 8;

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
