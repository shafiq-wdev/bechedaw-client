import { z } from 'zod';
import { businessNameSchema } from '@/lib/validations/auth';

function isOpaqueDocumentReference(value: string): boolean {
  return (
    value.length > 0 && !/\s/.test(value) && !value.includes('://') && !/^https?:\/\//i.test(value)
  );
}

/**
 * Seller application form (matches `POST /seller-applications`). The server
 * requires a 20-2000 character description and an opaque document reference
 * (never a URL), because private document uploads are not connected yet.
 */
export const sellerApplicationFormSchema = z.object({
  businessName: businessNameSchema,
  businessDescription: z
    .string({ error: 'Business description is required' })
    .trim()
    .min(20, { error: 'Business description must be at least 20 characters' })
    .max(2000, { error: 'Business description must be at most 2000 characters' }),
  nidOrDocument: z
    .string({ error: 'Document reference is required' })
    .trim()
    .min(1, { error: 'Document reference is required' })
    .max(512, { error: 'Document reference must be at most 512 characters' })
    .refine(isOpaqueDocumentReference, {
      error: 'Enter an opaque private document reference, not a URL or a value with spaces',
    }),
});

export type SellerApplicationFormInput = z.input<typeof sellerApplicationFormSchema>;
export type SellerApplicationFormValues = z.output<typeof sellerApplicationFormSchema>;
