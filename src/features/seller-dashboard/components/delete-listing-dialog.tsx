'use client';

import { useState } from 'react';
import { LoaderCircle, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { FormAlert } from '@/components/shared/form-alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { getApiErrorMessage } from '@/lib/api/form-errors';
import { useDeleteSellerListing } from '../hooks';

interface DeleteListingDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly listingId: string;
  readonly listingTitle: string;
}

/** Confirmation dialog for deleting a seller-owned listing. */
export function DeleteListingDialog({
  open,
  onOpenChange,
  listingId,
  listingTitle,
}: DeleteListingDialogProps) {
  const deleteMutation = useDeleteSellerListing();
  const pending = deleteMutation.isPending;
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleOpenChange = (nextOpen: boolean) => {
    if (pending) {
      return;
    }
    if (!nextOpen) {
      setErrorMessage(null);
      deleteMutation.reset();
    }
    onOpenChange(nextOpen);
  };

  const handleConfirm = async () => {
    setErrorMessage(null);
    try {
      await deleteMutation.mutateAsync(listingId);
      toast.success('Listing deleted', {
        description: `${listingTitle} has been removed from your listings.`,
      });
      onOpenChange(false);
    } catch (error) {
      setErrorMessage(
        getApiErrorMessage(error, 'We could not delete this listing right now. Please try again.'),
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={!pending}
        className="max-w-lg"
        {...(pending
          ? {
              onEscapeKeyDown: (event: KeyboardEvent) => event.preventDefault(),
              onPointerDownOutside: (event: Event) => event.preventDefault(),
              onInteractOutside: (event: Event) => event.preventDefault(),
            }
          : {})}
      >
        <DialogHeader>
          <span className="flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <Trash2 className="size-5" aria-hidden="true" />
          </span>
          <DialogTitle>Delete this listing?</DialogTitle>
          <DialogDescription>
            {listingTitle} will be removed from your listings. If the listing has order history,
            Bechedaw keeps an archived record so past orders stay intact.
          </DialogDescription>
        </DialogHeader>

        {errorMessage ? <FormAlert variant="error" message={errorMessage} /> : null}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={pending}
          >
            Keep listing
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => void handleConfirm()}
            disabled={pending}
          >
            {pending ? (
              <>
                <LoaderCircle
                  className="animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
                Deleting…
              </>
            ) : (
              'Delete listing'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
