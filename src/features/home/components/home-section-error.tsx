'use client';

import { useRouter } from 'next/navigation';
import { ErrorState } from '@/components/shared/error-state';

interface HomeSectionErrorProps {
  readonly title: string;
  readonly description: string;
}

/** Retryable error panel for a homepage section whose server fetch failed. */
export function HomeSectionError({ title, description }: HomeSectionErrorProps) {
  const router = useRouter();

  return (
    <ErrorState
      title={title}
      description={description}
      onRetry={() => router.refresh()}
      retryLabel="Try again"
    />
  );
}
