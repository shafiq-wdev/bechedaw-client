import type { ListingCardDto, ListingCondition, ProductCardData } from '@/types/listing';
import { getCategoryPresentation } from '@/lib/utils/category-presentation';

const CONDITION_LABELS: Record<ListingCondition, string> = {
  new: 'New',
  'like-new': 'Like new',
  used: 'Used',
  refurbished: 'Refurbished',
};

/** Human-readable condition badge label for the lowercase API enum values. */
export function formatListingCondition(condition: ListingCondition): string {
  return CONDITION_LABELS[condition] ?? condition;
}

/**
 * Convert a public `ListingCard` DTO into the `ProductCardData` view model.
 * Detail links point at the listing detail route; the card falls back to a
 * tone-matched illustration when the listing has no cover image.
 */
export function toProductCardData(listing: ListingCardDto): ProductCardData {
  const presentation = getCategoryPresentation(listing.category.name);
  return {
    id: listing.id,
    title: listing.title,
    description: listing.shortDescription,
    price: listing.price,
    currency: listing.currency,
    category: listing.category.name,
    condition: formatListingCondition(listing.condition),
    location: listing.location,
    imageUrl: listing.coverImage,
    href: `/listings/${encodeURIComponent(listing.id)}`,
    icon: presentation.icon,
    tone: presentation.tone,
  };
}
