import { z } from 'zod';
import { emailSchema } from './auth';

/**
 * Newsletter form validation (UI preview only — no backend subscription yet).
 * Mirrors the shared email rule used across auth and profile forms.
 */
export const newsletterSchema = z.object({
  email: emailSchema,
});

export type NewsletterInput = z.input<typeof newsletterSchema>;
export type NewsletterValues = z.output<typeof newsletterSchema>;
