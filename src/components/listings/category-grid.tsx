import Link from 'next/link';
import { ArrowUpRight, Tags } from 'lucide-react';
import type { CategoryCardData } from '@/types/category';
import { cn } from '@/lib/utils/cn';
import { CATEGORY_TONE_SURFACE } from '@/lib/utils/tones';

interface CategoryGridProps {
  categories: readonly CategoryCardData[];
  className?: string;
}

/** Responsive category tile grid (HOME-09) shared by home and `/categories`. */
export function CategoryGrid({ categories, className }: CategoryGridProps) {
  return (
    <div
      data-slot="category-grid"
      className={cn('grid gap-4 sm:grid-cols-2 lg:grid-cols-3', className)}
    >
      {categories.map((category) => {
        const Icon = category.icon ?? Tags;
        const tone = category.tone ?? 'sage';
        const description =
          category.description && category.description.trim().length > 0
            ? category.description
            : 'Explore pre-owned finds in this category.';
        return (
          <Link
            key={category.id}
            href={category.href}
            className="group flex flex-col gap-4 rounded-2xl border border-border/90 bg-card p-5 shadow-soft transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lift focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none motion-reduce:transform-none motion-reduce:transition-none"
          >
            <div className="flex items-start justify-between gap-3">
              <span
                className={cn(
                  'flex size-12 items-center justify-center rounded-xl',
                  CATEGORY_TONE_SURFACE[tone],
                )}
              >
                <Icon className="size-6" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors group-hover:border-primary/30 group-hover:bg-secondary group-hover:text-primary">
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </span>
            </div>
            <div className="grid gap-1">
              <h3 className="font-display text-xl leading-tight tracking-[-0.01em] text-foreground">
                {category.name}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
