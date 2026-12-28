import { z } from 'zod';
import { isHttpUrl } from '@/lib/validations/auth';

/** Action dialog reason/note field. Empty values are allowed unless `required`. */
export function buildActionReasonSchema(options: {
  readonly required?: boolean;
  readonly maxLength?: number;
}) {
  const maxLength = options.maxLength ?? 500;
  const base = z.string({ error: 'This field must be text' }).trim().max(maxLength, {
    error: `Must be at most ${maxLength} characters`,
  });
  if (options.required === true) {
    return z.object({
      reason: base.min(1, { error: 'A reason is required' }),
    });
  }
  return z.object({ reason: base });
}

const categoryDescriptionSchema = z
  .string({ error: 'Description must be text' })
  .trim()
  .max(2000, { error: 'Description must be at most 2000 characters' });

const categoryImageSchema = z
  .string({ error: 'Image URL must be text' })
  .trim()
  .max(2048, { error: 'Image URL must be at most 2048 characters' })
  .refine((value) => value.length === 0 || isHttpUrl(value), {
    error: 'Enter a valid http(s) image URL, or leave this empty',
  });

/** Create/edit category form mirroring the server category validation rules. */
export const categoryFormSchema = z.object({
  name: z
    .string({ error: 'Name is required' })
    .trim()
    .min(2, { error: 'Name must be at least 2 characters' })
    .max(80, { error: 'Name must be at most 80 characters' }),
  description: categoryDescriptionSchema,
  image: categoryImageSchema,
  isActive: z.boolean(),
});

export type CategoryFormInput = z.input<typeof categoryFormSchema>;
export type CategoryFormValues = z.output<typeof categoryFormSchema>;
