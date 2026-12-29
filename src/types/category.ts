import type { LucideIcon } from 'lucide-react';
import type { CategoryTone } from '@/config/home';

/**
 * Public category returned by `GET /categories` (active categories only for
 * anonymous callers). See `docs/api/api-contract.md` §4.4.
 */
export interface CategoryDto {
  readonly id: string;
  readonly name: string;
  readonly description: string | null;
  readonly image: string | null;
  readonly isActive: boolean;
  readonly listingCount: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

/**
 * View model consumed by `CategoryGrid`. Kept independent from transport DTOs
 * and preview config so the grid works with both live and preview data.
 */
export interface CategoryCardData {
  readonly id: string;
  readonly name: string;
  readonly description?: string | null;
  readonly href: string;
  readonly image?: string | null;
  readonly listingCount?: number;
  readonly icon?: LucideIcon;
  readonly tone?: CategoryTone;
}
