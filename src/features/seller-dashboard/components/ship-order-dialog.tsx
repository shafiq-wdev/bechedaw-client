'use client';

import { LoaderCircle, Truck } from 'lucide-react';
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
import { useShipSellerOrder } from '../hooks';
import { formatSellerOrderReference } from '../presentation';
import {
  shipOrderFormSchema,
  type ShipOrderFormInput,
  type ShipOrderFormValues,
} from '../validation';

interface ShipOrderDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly orderId: string;
  readonly listingTitle: string;
}

/** Confirmation dialog for marking a paid, confirmed sale as shipped. */
export function ShipOrderDialog({
  open,
  onOpenChange,
  orderId,
  listingTitle,
}: ShipOrderDialogProps) {
  const shipMutation = useShipSellerOrder();
  const pending = shipMutation.isPending;

  const form = useAppForm<ShipOrderFormInput, unknown, ShipOrderFormValues>({
    resolver: createFormResolver(shipOrderFormSchema),
    defaultValues: { note: '' },
  });

  const rootError = getRootFormError(form.formState.errors as Partial<Record<string, unknown>>);

  const handleOpenChange = (nextOpen: boolean) => {
    if (pending) {
      return;
    }
    if (!nextOpen) {
      form.reset({ note: '' });
      shipMutation.reset();
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = async (values: ShipOrderFormValues) => {
    form.clearErrors('root.server');
    const note = values.note.trim();
    try {
      await shipMutation.mutateAsync({
        orderId,
        ...(note.length > 0 ? { note } : {}),
      });
      toast.success('Sale marked as shipped', {
        description: `${listingTitle} (${formatSellerOrderReference(orderId)}) is now on its way to the buyer.`,
      });
      form.reset({ note: '' });
      onOpenChange(false);
    } catch (error) {
      applyApiErrorToForm(error, form.setError, {
        fieldMap: { note: 'note' },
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
          <span className="flex size-11 items-center justify-center rounded-full bg-accent-soft text-accent">
            <Truck className="size-5" aria-hidden="true" />
          </span>
          <DialogTitle>Mark this sale as shipped?</DialogTitle>
          <DialogDescription>
            Confirm that {listingTitle} ({formatSellerOrderReference(orderId)}) has been handed to
            the delivery service. The buyer will then be able to confirm receipt.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} noValidate className="grid gap-4">
            {rootError ? <FormAlert variant="error" message={rootError} /> : null}

            <FormField
              control={form.control}
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Shipping note (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      value={field.value ?? ''}
                      rows={3}
                      maxLength={500}
                      placeholder="e.g. Courier name or tracking reference"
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
                Not yet
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? (
                  <>
                    <LoaderCircle
                      className="animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    Marking shipped…
                  </>
                ) : (
                  'Mark as shipped'
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
