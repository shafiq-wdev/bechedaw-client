'use client';

import { useContext } from 'react';
import { cn } from '@/lib/utils/cn';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { createFormResolver } from '@/lib/forms/use-app-form';
import { checkoutFormSchema } from '@/features/orders/validation';
import { Button } from '@/components/ui/button';

type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

interface ShippingAddressFormProps {
  onSubmit: (values: CheckoutFormValues) => void;
}

export function ShippingAddressForm({ onSubmit }: ShippingAddressFormProps) {
  const form = useForm<CheckoutFormValues>({
    resolver: createFormResolver(checkoutFormSchema),
    defaultValues: {
      fullName: '',
      phone: '',
      line1: '',
      city: '',
      area: '',
      postalCode: '',
      notes: '',
    },
  });

  const { register, handleSubmit, watch, formState: { errors } } = form;

  const phone = watch('phone');

  return (
    <fieldset className="border rounded-xl p-6 space-y-4">
      <legend className="font-display font-medium text-sm tracking-[-0.01em] text-muted-foreground">
        Shipping address
      </legend>

      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="checkout-fullname">Full name</Label>
          <Input
            id="checkout-fullname"
            {...register('fullName')}
            placeholder="John Doe"
            disabled={false}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>
          )}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="checkout-phone">Phone</Label>
          <Input
            id="checkout-phone"
            {...register('phone')}
            type="tel"
            placeholder="+1 555-123-4567"
            disabled={false}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
          )}
        </div>

        <div className="grid gap-2">
          <Label htmlFor="checkout-address1">Address line 1</Label>
          <Input
            id="checkout-address1"
            {...register('line1')}
            placeholder="123 Main St"
            disabled={false}
          />
          {errors.line1 && (
            <p className="mt-1 text-xs text-red-600">{errors.line1.message}</p>
          )}
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <div>
            <Label htmlFor="checkout-city">City</Label>
            <Input
              id="checkout-city"
              {...register('city')}
              placeholder="City"
              disabled={false}
            />
            {errors.city && (
              <p className="mt-1 text-xs text-red-600">{errors.city.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="checkout-postalcode">Postal code</Label>
            <Input
              id="checkout-postalcode"
              {...register('postalCode')}
              placeholder="12345"
              type="text"
              disabled={false}
            />
            {errors.postalCode && (
              <p className="mt-1 text-xs text-red-600">{errors.postalCode.message}</p>
            )}
          </div>
        </div>

        <div>
          <Label htmlFor="checkout-area">Area/State</Label>
          <Input
            id="checkout-area"
            {...register('area')}
            placeholder="Optional area or state"
            disabled={false}
          />
          {errors.area && (
            <p className="mt-1 text-xs text-red-600">{errors.area.message}</p>
          )}
        </div>
      </form>
    </fieldset>
  );
}