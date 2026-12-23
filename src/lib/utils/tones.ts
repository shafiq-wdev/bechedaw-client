import type { CategoryTone } from '@/config/home';

/** Static Tailwind class maps for category tone surfaces (never build class names dynamically). */
export const CATEGORY_TONE_SURFACE: Record<CategoryTone, string> = {
  accent: 'bg-accent-soft text-accent',
  highlight: 'bg-warning-soft text-warning',
  sage: 'bg-secondary text-primary',
  pine: 'bg-primary text-primary-foreground',
};

/** Softer background-only variants for larger illustration panels. */
export const CATEGORY_TONE_PANEL: Record<CategoryTone, string> = {
  accent: 'bg-accent-soft/70 text-accent',
  highlight: 'bg-warning-soft/80 text-warning',
  sage: 'bg-secondary/80 text-primary',
  pine: 'bg-primary/10 text-primary',
};
