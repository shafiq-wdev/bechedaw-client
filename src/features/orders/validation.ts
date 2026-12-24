import { z } from 'zod';
import { isValidPhoneNumber } from '@/lib/validations/auth';

const requiredText = (label: string, max: number) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, { error: `${label} is required` })
    .max(max, { error: `${label} must be at most ${max} characters` });

const optionalText = (label: string, max: number) =>
  z
    .string({ error: `${label} must be a string` })
    .trim()
    .max(max, {
      error: `${label} must be at most ${max} characters`,
    });

/** Checkout shipping address form (matches `POST /orders` shippingAddress schema). */
export const checkoutFormSchema = z.object({
  fullName: requiredText('Full name', 80),
  phone: z
    .string({ error: 'Phone is required' })
    .trim()
    .min(1, { error: 'Phone is required' })
    .refine(isValidPhoneNumber, {
      error: 'Enter a valid phone number with 7-15 digits (digits, +, spaces or hyphens)',
    }),
  line1: requiredText('Address line 1', 200),
  city: requiredText('City', 100),
  area: optionalText('Area', 100),
  postalCode: optionalText('Postal code', 20),
  notes: optionalText('Delivery notes', 500),
});

export type CheckoutFormInput = z.input<typeof checkoutFormSchema>;
export type CheckoutFormValues = z.output<typeof checkoutFormSchema>;

/** Cancel-order dialog form (optional reason, server limit 500). */
export const cancelOrderFormSchema = z.object({
  reason: z
    .string({ error: 'Reason must be a string' })
    .trim()
    .max(500, { error: 'Reason must be at most 500 characters' }),
});

export type CancelOrderFormInput = z.input<typeof cancelOrderFormSchema>;
export type CancelOrderFormValues = z.output<typeof cancelOrderFormSchema>;

/** Review dialog form (rating 1-5, optional comment 3-1000 when provided). */
export const reviewFormSchema = z.object({
  rating: z
    .number({ error: 'Choose a rating from 1 to 5 stars' })
    .int({ error: 'Choose a rating from 1 to 5 stars' })
    .min(1, { error: 'Choose a rating from 1 to 5 stars' })
    .max(5, { error: 'Choose a rating from 1 to 5 stars' }),
  comment: z
    .string({ error: 'Comment must be a string' })
    .trim()
    .max(1000, { error: 'Comment must be at most 1000 characters' })
    .refine((value) => value.length === 0 || value.length >= 3, {
      error: 'Comment must be at least 3 characters, or leave it empty',
    }),
});

export type ReviewFormInput = z.input<typeof reviewFormSchema>;
export type ReviewFormValues = z.output<typeof reviewFormSchema>;
