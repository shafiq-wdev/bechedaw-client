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
import { useDeliverOrder } from '../hooks';
import { formatOrderReference } from '../presentation';

interface DeliverOrderDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly orderId: string;
  readonly listingTitle: string;
}

/** Confirmation dialog for marking a shipped order as received (ORD-05). */
export function DeliverOrderDialog({
  open,
  onOpenChange,
  orderId,
  listingTitle,
}: DeliverOrderDialogProps) {
  const deliverMutation = useDeliverOrder();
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
      toast.success('Order marked as delivered', {
        description: `You can now leave a review for ${listingTitle}.`,
      });
      onOpenChange(false);
    } catch (error) {
      setErrorMessage(
        getApiErrorMessage(
          error,
          'We could not mark this order as delivered right now. Please try again.',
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
          <DialogTitle>Confirm you received this order?</DialogTitle>
          <DialogDescription>
            This marks {formatOrderReference(orderId)} for {listingTitle} as delivered. Only confirm
            once the item is in your hands; reviews can be left after delivery.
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
                Confirming…
              </>
            ) : (
              'Confirm delivery'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
