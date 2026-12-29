import type { CategoryDto, CategoryCardData } from '@/types/category';
import { getCategoryPresentation } from '@/lib/utils/category-presentation';

/** Convert an active category DTO into the card view model used by `CategoryGrid`. */
export function toCategoryCardData(category: CategoryDto): CategoryCardData {
  const presentation = getCategoryPresentation(category.name);
  return {
    id: category.id,
    name: category.name,
    description: category.description,
    href: `/listings?category=${encodeURIComponent(category.id)}`,
    image: category.image,
    listingCount: category.listingCount,
    icon: presentation.icon,
    tone: presentation.tone,
  };
}
