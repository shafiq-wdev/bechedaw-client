'use client';

import Image from 'next/image';
import { useState } from 'react';

/** Default placeholder image when a listing has no cover image or it fails to load. */
export const DEFAULT_LISTING_IMAGE =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"%3E%3Crect width="400" height="300" fill="%23e5e7eb"%3E%3C/rect%3E%3Ctext x="200" y="150" fill="%236b7280" font-size="20" font-family="sans-serif"%3ENo image%3C/text%3E%3C/svg%3E';

interface ListingImageProps {
  src?: string | null;
  alt: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
}

/** Fills its positioned parent and falls back to a placeholder if the remote image fails. */
export function ListingImage({ src, alt, priority, sizes, className }: ListingImageProps) {
  const url = typeof src === 'string' ? src.trim() : '';
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const hasUsableSource = url.length > 0 && failedUrl !== url;
  const resolvedSrc = hasUsableSource ? url : DEFAULT_LISTING_IMAGE;

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      className={className}
      unoptimized={!hasUsableSource}
      onError={() => {
        if (hasUsableSource) setFailedUrl(url);
      }}
    />
  );
}
