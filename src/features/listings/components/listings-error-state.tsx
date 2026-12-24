'use client';

import { useRouter } from 'next/navigation';
import { ErrorState } from '@/components/shared/error-state';

/** Retryable error panel for the server-rendered listings browse page. */
export function ListingsErrorState() {
  const router = useRouter();
  return (
    <ErrorState
      title="Listings could not be loaded"
      description="We could not load the marketplace listings right now. Please try again in a moment."
      onRetry={() => router.refresh()}
      retryLabel="Reload listings"
    />
  );
}
