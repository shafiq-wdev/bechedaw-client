import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ImageOff, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { ProductCardData } from '@/types/listing';
import { cn } from '@/lib/utils/cn';
import { formatCurrency } from '@/lib/utils/format';
import { CATEGORY_TONE_PANEL } from '@/lib/utils/tones';

interface ProductCardProps {
  listing: ProductCardData;
  className?: string;
  /** Set true for cards visible above the fold (passed through to next/image). */
  priority?: boolean;
}

/** Default placeholder image when a listing has no cover image. */
const DEFAULT_IMAGE =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"%3E%3Crect width="400" height="300" fill="%23e5e7eb"%3E%3C/rect%3E%3C/text x="200" y="150" fill="%236b7280" font-size="20" font-family="sans-serif"%3ENo image%3C/text%3E%3C/svg%3E';

/**
 * Marketplace listing card (HOME-06): image, condition, category, title, short
 * description, price, seller location and a View details action. Works with
 * real Cloudinary images or a tone-matched fallback illustration.
 */
export function ProductCard({ listing, className, priority = false }: ProductCardProps) {
  const {
    id,
    title,
    description,
    price,
    currency = 'BDT',
    category,
    condition,
    location,
    imageUrl,
    icon: Icon = ImageOff,
    tone = 'sage',
    isPreview = false,
  } = listing;

  const href = listing.href ?? (isPreview ? '/listings' : `/listings/${id}`);

  return (
    <Card
      data-slot="product-card"
      className={cn(
        'group relative h-full gap-0 overflow-hidden p-0 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lift motion-reduce:transform-none motion-reduce:transition-none',
        className,
      )}
    >
      <div
        className={cn(
          'relative aspect-[4/3] w-full overflow-hidden',
          imageUrl ? 'bg-muted' : CATEGORY_TONE_PANEL[tone],
        )}
      >
        {imageUrl
          ? (
              <Image
                src={imageUrl}
                alt={title}
                fill
                priority={priority}
                sizes="(min-width: 1280px) 22rem, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 92vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
              />
            )
          : (
              <Image
                src={DEFAULT_IMAGE}
                alt={title}
                fill
                priority={priority}
                sizes="(min-width: 1280px) 22rem, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 92vw"
                className="object-cover opacity-80"
              />
            )}

        <div className="absolute top-3 left-3 flex max-w-[calc(100%-1.5rem)] flex-wrap gap-1.5">
          {condition ? (
            <Badge className="bg-primary/92 text-primary-foreground shadow-soft backdrop-blur-sm">
              {condition}
            </Badge>
          ) : null}
          {isPreview ? (
            <Badge variant="outline" className="border-border bg-card/90 text-muted-foreground">
              Preview
            </Badge>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-xs">
          {category ? (
            <span className="font-semibold tracking-[0.12em] text-accent uppercase">
              {category}
            </span>
          ) : (
            <span aria-hidden="true" />
          )}
          {location ? (
            <span className="inline-flex min-w-0 items-center gap-1 text-muted-foreground">
              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{location}</span>
            </span>
          ) : null}
        </div>

        <h3 className="font-display text-xl leading-snug tracking-[-0.01em] text-foreground">
          <Link
            href={href}
            className="rounded-sm outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-offset-2 focus-visible:after:ring-offset-background"
          >
            {title}
          </Link>
        </h3>

        {description ? (
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}

        <p className="mt-auto pt-2 font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
          {formatCurrency(price, currency)}
        </p>

        <Button
          asChild
          variant="outline"
          size="sm"
          className="relative z-10 mt-1 w-full justify-between"
        >
          <Link href={href}>
            View details
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </Card>
  );
}

/** Matching loading placeholder for grids of `ProductCard`s. */
export function ProductCardSkeleton() {
  return (
    <Card
      data-slot="product-card-skeleton"
      aria-hidden="true"
      className="h-full gap-0 overflow-hidden p-0"
    >
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="grid gap-3 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-24" />
        </div>
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="mt-1 h-8 w-28" />
        <Skeleton className="mt-1 h-9 w-full rounded-full" />
      </div>
    </Card>
  );
}
