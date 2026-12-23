import { LoadingState } from '@/components/shared/loading-state';

export default function PublicLoading() {
  return (
    <div className="page-container section-y">
      <LoadingState
        className="mx-auto max-w-xl"
        label="Loading the marketplace"
        description="Getting the latest pages and listings ready for you."
      />
    </div>
  );
}
