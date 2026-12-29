'use client';

import { useState } from 'react';
import { LoaderCircle, PackageCheck } from 'lucide-react';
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
import { useDeliverSellerOrder } from '../hooks';
import { formatSellerOrderReference } from '../presentation';

interface DeliverSaleDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly orderId: string;
  readonly listingTitle: string;
}

/** Confirmation dialog for marking a shipped, paid sale as delivered. */
export function DeliverSaleDialog({
  open,
  onOpenChange,
  orderId,
  listingTitle,
}: DeliverSaleDialogProps) {
  const deliverMutation = useDeliverSellerOrder();
  const pending = deliverMutation.isPending;
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleOpenChange = (nextOpen: boolean) => {
    if (pending) {
      return;
    }
    if (!nextOpen) {
      setErrorMessage(null);
      deliverMutation.reset();
    }
    onOpenChange(nextOpen);
  };

  const handleConfirm = async () => {
    setErrorMessage(null);
    try {
      await deliverMutation.mutateAsync(orderId);
      toast.success('Sale marked as delivered', {
        description: `${listingTitle} (${formatSellerOrderReference(orderId)}) is now marked as delivered.`,
      });
      onOpenChange(false);
    } catch (error) {
      setErrorMessage(
        getApiErrorMessage(
          error,
          'We could not mark this sale as delivered right now. Please try again.',
        ),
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
          <span className="flex size-11 items-center justify-center rounded-full bg-success-soft text-success">
            <PackageCheck className="size-5" aria-hidden="true" />
          </span>
          <DialogTitle>Mark this sale as delivered?</DialogTitle>
          <DialogDescription>
            Confirm that {listingTitle} ({formatSellerOrderReference(orderId)}) has reached the
            buyer. Only mark it delivered once the item has been received.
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
            Not yet
          </Button>
          <Button type="button" onClick={() => void handleConfirm()} disabled={pending}>
            {pending ? (
              <>
                <LoaderCircle
                  className="animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
                Marking delivered…
              </>
            ) : (
              'Mark as delivered'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
