import type { LucideIcon } from 'lucide-react';
import type { CategoryTone } from '@/config/home';

/**
 * View model consumed by `ProductCard`. DTO mappers in later phases should
 * convert API listing summaries into this shape so card components stay
 * decoupled from transport details.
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
