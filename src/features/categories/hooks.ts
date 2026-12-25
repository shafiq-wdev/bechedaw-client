'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchActiveCategories } from './client-api';

export const categoryKeys = {
  all: ['categories'] as const,
  active: () => [...categoryKeys.all, 'active'] as const,
};

/** Load active categories in the browser for backend-driven forms and filters. */
export function useActiveCategories() {
  return useQuery({
    queryKey: categoryKeys.active(),
    queryFn: ({ signal }) => fetchActiveCategories(signal),
    staleTime: 60_000,
  });
}
