import Image from 'next/image';
import { ImageOff } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface ThumbnailImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  sizes?: string;
}

/** Small entity thumbnail (listing/order/review) with a neutral fallback. */
export function ThumbnailImage({ src, alt, className, sizes = '96px' }: ThumbnailImageProps) {
  const url = typeof src === 'string' ? src.trim() : '';

  return (
    <span
      className={cn(
        'relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-muted text-muted-foreground',
        className,
      )}
      aria-hidden={url.length === 0 ? true : undefined}
    >
      {url.length > 0 ? (
        <Image src={url} alt={alt} fill unoptimized sizes={sizes} className="object-cover" />
      ) : (
        <ImageOff className="size-5" aria-hidden="true" />
      )}
    </span>
  );
}
