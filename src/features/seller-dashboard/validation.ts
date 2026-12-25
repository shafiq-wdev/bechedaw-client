import { z } from 'zod';
import { isHttpUrl, isValidPhoneNumber } from '@/lib/validations/auth';
import { LISTING_CONDITIONS } from '@/types/listing';

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

const titleSchema = z
  .string({ error: 'Title is required' })
  .trim()
  .min(3, { error: 'Title must be at least 3 characters' })
  .max(120, { error: 'Title must be at most 120 characters' });

const descriptionSchema = z
  .string({ error: 'Description is required' })
  .trim()
  .min(10, { error: 'Description must be at least 10 characters' })
  .max(5000, { error: 'Description must be at most 5000 characters' });

const imageUrlSchema = z
  .string({ error: 'Image URL is required' })
  .trim()
  .min(1, { error: 'Image URL is required' })
  .max(2048, { error: 'Image URL must be at most 2048 characters' })
  .refine(isHttpUrl, { error: 'Enter a valid http(s) image URL' });

const priceSchema = z
  .string({ error: 'Price is required' })
  .trim()
  .min(1, { error: 'Price is required' })
  .refine((value) => /^\d+(?:\.\d+)?$/.test(value) && Number(value) > 0, {
    error: 'Enter a price greater than 0',
  });

/** Create/edit listing form. Mirrors the approved `POST/PATCH /seller/listings` schema. */
export const listingFormSchema = z.object({
  title: titleSchema,
  description: descriptionSchema,
  images: z.array(imageUrlSchema).min(1, { error: 'Add at least one image URL' }),
  price: priceSchema,
  categoryId: z
    .string({ error: 'Choose a category' })
    .trim()
    .refine((value) => objectIdPattern.test(value), { error: 'Choose a category' }),
  condition: z.enum(LISTING_CONDITIONS, { error: 'Choose a condition' }),
  location: z
    .string({ error: 'Location is required' })
    .trim()
    .min(2, { error: 'Location must be at least 2 characters' })
    .max(100, { error: 'Location must be at most 100 characters' }),
});

export type ListingFormInput = z.input<typeof listingFormSchema>;
export type ListingFormValues = z.output<typeof listingFormSchema>;

/** Optional shipping note accepted by `PATCH /seller/orders/:id/ship`. */
export const shipOrderFormSchema = z.object({
  note: z
    .string({ error: 'Note must be a string' })
    .trim()
    .max(500, { error: 'Note must be at most 500 characters' }),
});

export type ShipOrderFormInput = z.input<typeof shipOrderFormSchema>;
export type ShipOrderFormValues = z.output<typeof shipOrderFormSchema>;

const optionalPhone = z
  .string({ error: 'Phone number must be a string' })
  .trim()
  .refine((value) => value.length === 0 || isValidPhoneNumber(value), {
    error: 'Phone number must contain 7-15 digits (digits, +, spaces or hyphens)',
  });

const optionalProfileImage = z
  .string({ error: 'Profile image URL must be a string' })
  .trim()
  .max(2048, { error: 'Profile image URL must be at most 2048 characters' })
  .refine((value) => value.length === 0 || isHttpUrl(value), {
    error: 'Enter a valid http(s) image URL, or leave this empty to remove your photo',
  });

const optionalAddress = z
  .string({ error: 'Address must be a string' })
  .trim()
  .max(500, { error: 'Address must be at most 500 characters' });

/**
 * Seller profile form. `name` is saved through `PATCH /me`; the remaining
 * fields are saved through `PATCH /seller-profile`. Empty optional values are
 * sent as `null` to clear them.
 */
export const sellerProfileFormSchema = z.object({
  name: z
    .string({ error: 'Name is required' })
    .trim()
    .min(2, { error: 'Name must be at least 2 characters' })
    .max(80, { error: 'Name must be at most 80 characters' }),
  businessName: z
    .string({ error: 'Business name must be a string' })
    .trim()
    .max(100, { error: 'Business name must be at most 100 characters' })
    .refine((value) => value.length === 0 || value.length >= 2, {
      error: 'Business name must be at least 2 characters, or leave it empty',
    }),
  businessDescription: z
    .string({ error: 'Business description must be a string' })
    .trim()
    .max(2000, { error: 'Business description must be at most 2000 characters' }),
  phone: optionalPhone,
  profileImage: optionalProfileImage,
  address: optionalAddress,
});

export type SellerProfileFormInput = z.input<typeof sellerProfileFormSchema>;
export type SellerProfileFormValues = z.output<typeof sellerProfileFormSchema>;
