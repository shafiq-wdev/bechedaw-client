'use client';

import Image from 'next/image';
import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { getCategoryPresentation } from '@/lib/utils/category-presentation';
import { cn } from '@/lib/utils/cn';
import { CATEGORY_TONE_PANEL } from '@/lib/utils/tones';
import type { ListingDetailDto } from '@/types/listing';

interface ListingGalleryProps {
  listing: ListingDetailDto;
}

/** Detail gallery with real listing images and a tone-matched empty fallback. */
export function ListingGallery({ listing }: ListingGalleryProps) {
  const images =
    listing.images.length > 0
      ? [...listing.images]
      : listing.coverImage
        ? [listing.coverImage]
        : [];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const safeIndex = Math.min(selectedIndex, Math.max(images.length - 1, 0));
  const activeImage = images[safeIndex];
  const activeFailed = activeImage !== undefined && failedUrls[activeImage] === true;

  if (images.length === 0 || activeImage === undefined || activeFailed) {
    const presentation = getCategoryPresentation(listing.category.name);
    const Icon = presentation.icon;
    return (
      <div
        className={cn(
          'relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-3xl border border-border/80',
          CATEGORY_TONE_PANEL[presentation.tone],
        )}
      >
        <span
          className="absolute -top-10 -right-10 size-40 rounded-full bg-current/10"
          aria-hidden="true"
        />
        <span
          className="absolute -bottom-14 -left-8 size-44 rounded-full bg-current/10"
          aria-hidden="true"
        />
        <div className="relative grid justify-items-center gap-3 px-6 text-center">
          <Icon className="size-20 opacity-80" strokeWidth={1.25} aria-hidden="true" />
          <p className="inline-flex items-center gap-2 text-sm font-medium opacity-80">
            <ImageOff className="size-4" aria-hidden="true" />
            {activeFailed ? 'Photos unavailable for this listing' : 'No photos provided for this listing'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-border/80 bg-muted shadow-soft">
        <Image
          src={activeImage}
          alt={`${listing.title} — photo ${safeIndex + 1} of ${images.length}`}
          fill
          priority
          unoptimized
          sizes="(min-width: 1024px) 56vw, 92vw"
          className="object-cover"
          onError={() => setFailedUrls((current) => ({ ...current, [activeImage]: true }))}
        />
        <Badge className="absolute bottom-3 left-3 bg-primary/90 text-primary-foreground backdrop-blur-sm">
          {safeIndex + 1} / {images.length}
        </Badge>
      </div>

      {images.length > 1 ? (
        <div
          role="group"
          aria-label="Listing photos"
          className="grid grid-cols-4 gap-2.5 sm:grid-cols-5"
        >
          {images.map((image, index) => {
            const active = index === safeIndex;
            return (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`Show photo ${index + 1}`}
                aria-pressed={active}
                className={cn(
                  'relative aspect-[4/3] overflow-hidden rounded-xl border-2 bg-muted transition-[border-color,box-shadow,transform] duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none',
                  active
                    ? 'border-primary shadow-soft'
                    : 'border-transparent opacity-80 hover:border-primary/30 hover:opacity-100',
                )}
              >
                {failedUrls[image] === true ? (
                  <span className="flex size-full items-center justify-center bg-muted text-muted-foreground">
                    <ImageOff className="size-5" aria-hidden="true" />
                  </span>
                ) : (
                  <Image
                    src={image}
                    alt=""
                    fill
                    unoptimized
                    sizes="160px"
                    className="object-cover"
                    onError={() => setFailedUrls((current) => ({ ...current, [image]: true }))}
                  />
                )}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
