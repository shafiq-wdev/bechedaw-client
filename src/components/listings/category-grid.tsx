import Image from 'next/image';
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
            className="group flex flex-col gap-4 rounded-2xl border border-border/90 bg-card p-4 shadow-soft transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lift focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none motion-reduce:transform-none motion-reduce:transition-none sm:p-5"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-muted">
              {category.image ? (
                <Image
                  src={category.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 92vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transform-none motion-reduce:transition-none"
                />
              ) : (
                <span
                  className={cn(
                    'flex h-full w-full items-center justify-center',
                    CATEGORY_TONE_SURFACE[tone],
                  )}
                >
                  <Icon className="size-10" strokeWidth={1.7} aria-hidden="true" />
                </span>
              )}
              <span className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full border border-border bg-card/90 text-muted-foreground shadow-soft backdrop-blur-sm transition-colors group-hover:border-primary/30 group-hover:bg-secondary group-hover:text-primary">
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </span>
            </div>
            <div className="grid gap-1 px-1 pb-1">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-xl leading-tight tracking-[-0.01em] text-foreground">
                  {category.name}
                </h3>
                {typeof category.listingCount === 'number' ? (
                  <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-primary">
                    {category.listingCount}{' '}
                    {category.listingCount === 1 ? 'listing' : 'listings'}
                  </span>
                ) : null}
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
