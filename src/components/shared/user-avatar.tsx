import Image from 'next/image';
import { cn } from '@/lib/utils/cn';
import { getInitials } from '@/lib/utils/format';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface UserAvatarProps {
  name?: string | null;
  image?: string | null;
  size?: AvatarSize;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: 'size-7 text-[0.65rem]',
  sm: 'size-9 text-xs',
  md: 'size-11 text-sm',
  lg: 'size-14 text-base',
  xl: 'size-20 text-lg',
};

const SIZE_PIXELS: Record<AvatarSize, number> = {
  xs: 28,
  sm: 36,
  md: 44,
  lg: 56,
  xl: 80,
};

/**
 * Avatar with an initials fallback. Remote profile images are rendered with
 * `unoptimized` because only Cloudinary is configured in `next.config.ts`.
 */
export function UserAvatar({ name, image, size = 'md', className }: UserAvatarProps) {
  const src = typeof image === 'string' ? image.trim() : '';

  if (src.length > 0) {
    return (
      <Image
        src={src}
        alt=""
        width={SIZE_PIXELS[size]}
        height={SIZE_PIXELS[size]}
        unoptimized
        className={cn(
          'shrink-0 rounded-full border border-border/70 bg-muted object-cover',
          SIZE_CLASSES[size],
          className,
        )}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full border border-border/60 bg-secondary font-semibold text-primary',
        SIZE_CLASSES[size],
        className,
      )}
    >
      {getInitials(name ?? '')}
    </span>
  );
}
