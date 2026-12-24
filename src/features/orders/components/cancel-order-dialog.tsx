'use client';

import { LoaderCircle } from 'lucide-react';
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { applyApiErrorToForm, getRootFormError } from '@/lib/api/form-errors';
import { createFormResolver, useAppForm } from '@/lib/forms/use-app-form';
import { useCancelOrder } from '../hooks';
import {
  cancelOrderFormSchema,
  type CancelOrderFormInput,
  type CancelOrderFormValues,
} from '../validation';
import { formatOrderReference } from '../presentation';

interface CancelOrderDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly orderId: string;
  readonly listingTitle: string;
}

/** Confirmation dialog for cancelling an unpaid pending order (DUI-09). */
export function CancelOrderDialog({
  open,
  onOpenChange,
  orderId,
  listingTitle,
}: CancelOrderDialogProps) {
  const cancelMutation = useCancelOrder();
  const pending = cancelMutation.isPending;

  const form = useAppForm<CancelOrderFormInput, unknown, CancelOrderFormValues>({
    resolver: createFormResolver(cancelOrderFormSchema),
    defaultValues: { reason: '' },
  });

  const rootError = getRootFormError(form.formState.errors as Partial<Record<string, unknown>>);

  const handleOpenChange = (nextOpen: boolean) => {
    if (pending) {
      return;
    }
    if (!nextOpen) {
      form.reset({ reason: '' });
      cancelMutation.reset();
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = async (values: CancelOrderFormValues) => {
    form.clearErrors('root.server');
    const reason = values.reason.trim();
    try {
      await cancelMutation.mutateAsync({
        orderId,
        ...(reason.length > 0 ? { reason } : {}),
      });
      toast.success('Order cancelled', {
        description: `${listingTitle} (${formatOrderReference(orderId)}) has been cancelled.`,
      });
      form.reset({ reason: '' });
      onOpenChange(false);
    } catch (error) {
      applyApiErrorToForm(error, form.setError, {
        fieldMap: { reason: 'reason' },
        setRootWhenFieldsExist: true,
      });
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
          <DialogTitle>Cancel this order?</DialogTitle>
          <DialogDescription>
            This will cancel {formatOrderReference(orderId)} for {listingTitle}. Cancellation is
            only possible while the order is pending and unpaid; this cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} noValidate className="grid gap-4">
            {rootError ? <FormAlert variant="error" message={rootError} /> : null}

            <FormField
              control={form.control}
              name="reason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason for cancelling (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={3}
                      maxLength={500}
                      placeholder="Let the seller know why you no longer need this item"
                      disabled={pending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={pending}
              >
                Keep order
              </Button>
              <Button type="submit" variant="destructive" disabled={pending}>
                {pending ? (
                  <>
                    <LoaderCircle
                      className="animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    Cancelling…
                  </>
                ) : (
                  'Cancel order'
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
