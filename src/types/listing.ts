import type { LucideIcon } from 'lucide-react';
import type { CategoryTone } from '@/config/home';

/** Condition values returned by the public listing DTOs. */
export type ListingCondition = 'new' | 'like-new' | 'used' | 'refurbished';

export const LISTING_CONDITIONS = ['new', 'like-new', 'used', 'refurbished'] as const;

/** Listing statuses returned by owner/admin preview DTOs. */
export type ListingStatus = 'pending' | 'approved' | 'rejected' | 'sold' | 'active';

export const LISTING_STATUSES = ['pending', 'approved', 'rejected', 'sold', 'active'] as const;

export const SELLER_LISTING_SORTS = [
  'newest',
  'oldest',
  'price_asc',
  'price_desc',
  'views',
] as const;

export type SellerListingSort = (typeof SELLER_LISTING_SORTS)[number];

export interface ListingCategorySummaryDto {
  readonly id: string;
  readonly name: string;
}

export interface SellerRatingSummaryDto {
  readonly average: number;
  readonly count: number;
}

export interface ListingCardSellerSummaryDto {
  readonly id: string;
  readonly name: string;
  readonly sellerRating: SellerRatingSummaryDto;
}

/**
 * Public listing card returned by `GET /listings`, `GET /listings/featured`
 * and listing summaries (`docs/api/api-contract.md` §4.5).
 */
export interface ListingCardDto {
  readonly id: string;
  readonly title: string;
  readonly shortDescription: string;
  readonly price: number;
  readonly currency: string;
  readonly coverImage: string | null;
  readonly condition: ListingCondition;
  readonly category: ListingCategorySummaryDto;
  readonly location: string;
  readonly seller: ListingCardSellerSummaryDto;
  readonly isFeatured: boolean;
  readonly views: number;
  readonly createdAt: string;
}

/** Seller-owned listing returned by `GET /seller/listings` and mutations. */
export interface SellerListingDto extends ListingCardDto {
  readonly description: string;
  readonly images: readonly string[];
  readonly categoryId: string;
  readonly status: ListingStatus;
  readonly rejectionReason: string | null;
  readonly updatedAt: string;
}

export interface CreateListingInput {
  readonly title: string;
  readonly description: string;
  readonly images: string[];
  readonly price: number;
  readonly categoryId: string;
  readonly condition: ListingCondition;
  readonly location: string;
}

export type UpdateSellerListingInput = Partial<CreateListingInput>;

export interface ListSellerListingsQuery {
  readonly status?: ListingStatus;
  readonly q?: string;
  readonly sort?: SellerListingSort;
  readonly page?: number;
  readonly limit?: number;
}

export interface ListingDetailSellerSummaryDto extends ListingCardSellerSummaryDto {
  readonly businessName: string | null;
  readonly profileImage: string | null;
  readonly location: string | null;
}

/** Full listing detail returned by `GET /listings/:id` (viewer-aware). */
export interface ListingDetailDto extends Omit<ListingCardDto, 'seller'> {
  readonly description: string;
  readonly images: readonly string[];
  readonly categoryId: string;
  readonly seller: ListingDetailSellerSummaryDto;
  readonly updatedAt: string;
  /** Present only for the listing owner or an admin previewing a non-public listing. */
  readonly status?: ListingStatus;
  readonly rejectionReason?: string | null;
  readonly isInWishlist: boolean;
  readonly canBuy: boolean;
}

/**
 * View model consumed by `ProductCard`. DTO mappers convert API listing
 * summaries into this shape so card components stay decoupled from transport
 * details.
 */
export interface ProductCardData {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly price: number;
  readonly currency?: string;
  readonly category?: string;
  readonly condition?: string;
  readonly location?: string;
  readonly imageUrl?: string | null;
  readonly href?: string;
  /** Fallback illustration when no image is available or for preview cards. */
  readonly icon?: LucideIcon;
  /** Surface tone used by the fallback illustration. */
  readonly tone?: CategoryTone;
  /** Marks illustrative content so it is never mistaken for a live listing. */
  readonly isPreview?: boolean;
}
