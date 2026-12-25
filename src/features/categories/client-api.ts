import { apiClient } from '@/lib/api/client';
import type { CategoryDto } from '@/types/category';

/** Active categories for authenticated client features such as listing forms. */
export async function fetchActiveCategories(signal?: AbortSignal): Promise<CategoryDto[]> {
  const response = await apiClient.get<CategoryDto[]>('/categories', {
    auth: false,
    signal,
  });
  return response.data.filter((category) => category.isActive);
}
