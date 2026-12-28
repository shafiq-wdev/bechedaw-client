import { Rectangle, User as UserIcon, Image } from 'lucide-react';

type SkeletonType = 'user' | 'listing' | 'card' | 'table-row' | 'avatar';

export function Skeleton({
  type = 'card',
  width = '100%',
  height,
  className,
}: {
  type?: SkeletonType;
  width?: string;
  height?: number;
  className?: string;
}) {
  const baseClassName = `
    animate-bounce rounded-md bg-border
    data-[state=default]:animate-none data-[state=loading]:animate-bounce
  `;

  const dimensions = {
    user: { width: '3rem', height: '3rem' },
    avatar: { width: '3rem', height: '3rem' },
    listing: { width: '100%', height: '8rem' },
    card: { width: '100%', height: '8rem' },
    'table-row': { width: '100%', height: '3.5rem' },
  };

  const { w, h } = dimensions[type as SkeletonType] || dimensions.card;
  const finalHeight = height || 8;

  return (
    <div
      className={`${baseClassName} ${className} overflow-hidden`}
      style={{ width, height: `${finalHeight}rem` }}
    />
  );
}