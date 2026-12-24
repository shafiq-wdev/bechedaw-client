import { z } from 'zod';
import { isHttpUrl, isValidPhoneNumber, nameSchema } from '@/lib/validations/auth';

const optionalProfileImage = z
  .string({ error: 'Profile image URL must be a string' })
  .trim()
  .max(2048, { error: 'Profile image URL must be at most 2048 characters' })
  .refine((value) => value.length === 0 || isHttpUrl(value), {
    error: 'Enter a valid http(s) image URL, or leave this empty to remove your photo',
  });

const optionalPhone = z
  .string({ error: 'Phone number must be a string' })
  .trim()
  .refine((value) => value.length === 0 || isValidPhoneNumber(value), {
    error: 'Phone number must contain 7-15 digits (digits, +, spaces or hyphens)',
  });

const optionalAddress = z
  .string({ error: 'Address must be a string' })
  .trim()
  .max(500, { error: 'Address must be at most 500 characters' });

/** Profile edit form. Empty optional fields are sent as `null` to clear them. */
export const profileFormSchema = z.object({
  name: nameSchema,
  profileImage: optionalProfileImage,
  phone: optionalPhone,
  address: optionalAddress,
});

export type ProfileFormInput = z.input<typeof profileFormSchema>;
export type ProfileFormValues = z.output<typeof profileFormSchema>;
