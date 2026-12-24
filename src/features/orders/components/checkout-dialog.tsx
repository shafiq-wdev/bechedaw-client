'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CheckCircle2, LoaderCircle } from 'lucide-react';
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
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { applyApiErrorToForm, getRootFormError } from '@/lib/api/form-errors';
import { createFormResolver, useAppForm } from '@/lib/forms/use-app-form';
import { formatCurrency } from '@/lib/utils/format';
import type { UserRole } from '@/types/auth';
import type { OrderDetailDto } from '@/types/order';
import { checkoutFormSchema, type CheckoutFormInput, type CheckoutFormValues } from '../validation';
import { useCreateOrder } from '../hooks';
import { formatOrderReference } from '../presentation';

interface CheckoutListing {
  readonly id: string;
  readonly title: string;
  readonly price: number;
  readonly currency: string;
}

interface CheckoutDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly listing: CheckoutListing;
  readonly buyerRole: UserRole;
  readonly buyerName?: string | null;
  readonly buyerPhone?: string | null;
}

function createDefaultValues(
  buyerName?: string | null,
  buyerPhone?: string | null,
): CheckoutFormInput {
  return {
    fullName: buyerName?.trim() ?? '',
    phone: buyerPhone?.trim() ?? '',
    line1: '',
    city: '',
    area: '',
    postalCode: '',
    notes: '',
  };
}

const ADDRESS_FIELD_MAP = {
  'shippingAddress.fullName': 'fullName',
  'shippingAddress.phone': 'phone',
  'shippingAddress.line1': 'line1',
  'shippingAddress.city': 'city',
  'shippingAddress.area': 'area',
  'shippingAddress.postalCode': 'postalCode',
  'shippingAddress.notes': 'notes',
} as const;

/**
 * Checkout dialog for `POST /orders`. Creates a pending order only; online
 * payment is not connected yet, so the UI says so explicitly. Buyer accounts
 * continue to the order detail page, while approved seller buyers stay in a
 * success state (the seller dashboard is out of scope for this milestone).
 */
export function CheckoutDialog({
  open,
  onOpenChange,
  listing,
  buyerRole,
  buyerName,
  buyerPhone,
}: CheckoutDialogProps) {
  const router = useRouter();
  const createOrderMutation = useCreateOrder();
  const pending = createOrderMutation.isPending;
  const [sellerSuccessOrder, setSellerSuccessOrder] = useState<OrderDetailDto | null>(null);

  const form = useAppForm<CheckoutFormInput, unknown, CheckoutFormValues>({
    resolver: createFormResolver(checkoutFormSchema),
    defaultValues: createDefaultValues(buyerName, buyerPhone),
  });

  const rootError = getRootFormError(form.formState.errors as Partial<Record<string, unknown>>);

  const resetDialog = () => {
    form.reset(createDefaultValues(buyerName, buyerPhone));
    createOrderMutation.reset();
    setSellerSuccessOrder(null);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (pending) {
      return;
    }
    if (!nextOpen) {
      resetDialog();
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = async (values: CheckoutFormValues) => {
    form.clearErrors('root.server');
    try {
      const order = await createOrderMutation.mutateAsync({
        listingId: listing.id,
        shippingAddress: {
          fullName: values.fullName,
          phone: values.phone,
          line1: values.line1,
          city: values.city,
          ...(values.area.length > 0 ? { area: values.area } : {}),
          ...(values.postalCode.length > 0 ? { postalCode: values.postalCode } : {}),
          ...(values.notes.length > 0 ? { notes: values.notes } : {}),
        },
      });

      if (buyerRole === 'user') {
        toast.success('Order created', {
          description: 'The item is reserved for you while payment is pending.',
        });
        form.reset(createDefaultValues(buyerName, buyerPhone));
        onOpenChange(false);
        router.push(`/dashboard/user/orders/${order.id}`);
        return;
      }

      toast.success('Order created', {
        description: 'The item is reserved for you while payment is pending.',
      });
      setSellerSuccessOrder(order);
    } catch (error) {
      applyApiErrorToForm(error, form.setError, {
        fieldMap: ADDRESS_FIELD_MAP,
        setRootWhenFieldsExist: true,
      });
    }
  };

  const blockedDialogProps = pending
    ? {
        onEscapeKeyDown: (event: KeyboardEvent) => event.preventDefault(),
        onPointerDownOutside: (event: Event) => event.preventDefault(),
        onInteractOutside: (event: Event) => event.preventDefault(),
      }
    : {};

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={!pending}
        className="max-h-[90dvh] max-w-xl overflow-y-auto"
        {...blockedDialogProps}
      >
        {sellerSuccessOrder !== null ? (
          <>
            <DialogHeader>
              <span className="flex size-11 items-center justify-center rounded-full bg-success-soft text-success">
                <CheckCircle2 className="size-5" aria-hidden="true" />
              </span>
              <DialogTitle>Order created</DialogTitle>
              <DialogDescription>
                We reserved {listing.title} for your account. The order is saved with payment
                pending because online payment is not connected yet.
              </DialogDescription>
            </DialogHeader>

            <dl className="grid gap-2 rounded-xl border border-border/80 bg-secondary/40 p-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Order reference</dt>
                <dd className="font-semibold">{formatOrderReference(sellerSuccessOrder.id)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Item</dt>
                <dd className="text-right font-medium">{sellerSuccessOrder.listing.title}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Amount due</dt>
                <dd className="font-semibold">
                  {formatCurrency(sellerSuccessOrder.amount, sellerSuccessOrder.currency)}
                </dd>
              </div>
            </dl>

            <FormAlert
              variant="info"
              title="What happens next"
              message="Online payments aren't available in this build, and the seller purchases page isn't part of this release yet. Keep this order reference handy while the order stays pending."
            />

            <DialogFooter>
              <Button asChild variant="outline">
                <Link href="/dashboard/seller">Seller dashboard</Link>
              </Button>
              <Button type="button" onClick={() => handleOpenChange(false)}>
                Continue browsing
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Checkout</DialogTitle>
              <DialogDescription>
                Confirm where {listing.title} should be delivered. Placing the order reserves it for
                you while payment is pending.
              </DialogDescription>
            </DialogHeader>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-secondary/40 px-4 py-3">
              <span className="min-w-0 truncate text-sm font-medium">{listing.title}</span>
              <span className="shrink-0 font-display text-xl font-semibold tracking-[-0.015em]">
                {formatCurrency(listing.price, listing.currency)}
              </span>
            </div>

            <FormAlert
              variant="info"
              title="Payment is not collected here"
              message="Submitting creates an order with payment pending. Online payments aren't connected yet, so no money is taken on this screen."
            />

            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} noValidate className="grid gap-4">
                {rootError ? <FormAlert variant="error" message={rootError} /> : null}

                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full name</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          autoComplete="name"
                          maxLength={80}
                          placeholder="Recipient's full name"
                          disabled={pending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone number</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            maxLength={24}
                            placeholder="+880 1XXX XXXXXX"
                            disabled={pending}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            autoComplete="address-level2"
                            maxLength={100}
                            placeholder="Dhaka"
                            disabled={pending}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="line1"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address line 1</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          autoComplete="address-line1"
                          maxLength={200}
                          placeholder="House, road and block"
                          disabled={pending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="area"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Area (optional)</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            autoComplete="address-line2"
                            maxLength={100}
                            placeholder="Neighbourhood or area"
                            disabled={pending}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="postalCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Postal code (optional)</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            autoComplete="postal-code"
                            maxLength={20}
                            placeholder="1207"
                            disabled={pending}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Delivery notes (optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          rows={3}
                          maxLength={500}
                          placeholder="Landmark, preferred delivery time or careful-handling notes"
                          disabled={pending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter className="pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleOpenChange(false)}
                    disabled={pending}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={pending}>
                    {pending ? (
                      <>
                        <LoaderCircle
                          className="animate-spin motion-reduce:animate-none"
                          aria-hidden="true"
                        />
                        Placing orderâ€¦
                      </>
                    ) : (
                      'Place order'
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
