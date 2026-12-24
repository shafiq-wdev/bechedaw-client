import { publicApiGet } from '@/lib/api/server';
import type { CategoryDto, CategoryCardData } from '@/types/category';
import { toCategoryCardData } from './mappers';

/**
 * Active categories for the homepage tile grid (HOME-09). The public endpoint
 * returns active categories only for anonymous server reads, already ordered
 * by the backend.
 */
export async function getPopularCategories(): Promise<CategoryCardData[]> {
  const response = await publicApiGet<CategoryDto[]>('/categories', {
    revalidate: 300,
    tags: ['categories'],
  });
  return response.data.map(toCategoryCardData);
}

/** Raw active category DTOs for backend-driven listing filters. */
export async function getActiveCategories(): Promise<CategoryDto[]> {
  const response = await publicApiGet<CategoryDto[]>('/categories', {
    revalidate: 60,
    tags: ['categories'],
  });
  return response.data.filter((category) => category.isActive);
}
