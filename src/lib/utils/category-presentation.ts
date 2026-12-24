import type { LucideIcon } from 'lucide-react';
import { Armchair, Bike, BookOpen, Laptop, Shirt, Tag, WashingMachine } from 'lucide-react';
import type { CategoryTone } from '@/config/home';

export interface CategoryPresentation {
  readonly icon: LucideIcon;
  readonly tone: CategoryTone;
}

interface CategoryPresentationRule {
  readonly keywords: readonly string[];
  readonly icon: LucideIcon;
  readonly tone: CategoryTone;
}

const DEFAULT_PRESENTATION: CategoryPresentation = { icon: Tag, tone: 'sage' };

/**
 * Tone-matched illustration (HOME-09) chosen from the category name. Live
 * categories only carry a name/description/image, so the icon and surface
 * tone are presentation details selected here rather than business data.
 */
const CATEGORY_PRESENTATION_RULES: readonly CategoryPresentationRule[] = [
  {
    keywords: ['electronic', 'computer', 'laptop', 'phone', 'camera', 'audio', 'tech', 'gadget'],
    icon: Laptop,
    tone: 'sage',
  },
  {
    keywords: ['furniture', 'chair', 'sofa', 'table', 'decor'],
    icon: Armchair,
    tone: 'accent',
  },
  {
    keywords: ['vehicle', 'bike', 'bicycle', 'car', 'motorcycle', 'scooter'],
    icon: Bike,
    tone: 'highlight',
  },
  {
    keywords: ['book', 'stationery', 'magazine'],
    icon: BookOpen,
    tone: 'pine',
  },
  {
    keywords: ['fashion', 'clothing', 'apparel', 'shoe', 'accessor', 'wear'],
    icon: Shirt,
    tone: 'highlight',
  },
  {
    keywords: ['appliance', 'kitchen'],
    icon: WashingMachine,
    tone: 'sage',
  },
];

export function getCategoryPresentation(name: string): CategoryPresentation {
  const normalized = name.trim().toLowerCase();
  if (normalized.length === 0) {
    return DEFAULT_PRESENTATION;
  }

  const rule = CATEGORY_PRESENTATION_RULES.find((candidate) =>
    candidate.keywords.some((keyword) => normalized.includes(keyword)),
  );
  if (rule === undefined) {
    return DEFAULT_PRESENTATION;
  }

  return { icon: rule.icon, tone: rule.tone };
}
