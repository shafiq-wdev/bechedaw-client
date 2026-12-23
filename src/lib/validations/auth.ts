import { z } from 'zod';
import { REGISTRATION_ROLES } from '@/types/auth';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+\d\s-]+$/;

export const PASSWORD_MIN_LENGTH = 6;
export const PASSWORD_MAX_LENGTH = 128;

/** Practical email validation aligned with the server user model (max 254 chars). */
export function isValidEmailAddress(value: string): boolean {
  return value.length <= 254 && EMAIL_PATTERN.test(value);
}

/** Digits, `+`, spaces or hyphens only, with 7-15 digits after removing separators. */
export function isValidPhoneNumber(value: string): boolean {
  if (!PHONE_PATTERN.test(value)) {
    return false;
  }
  const digits = value.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      url.hostname.length > 0 &&
      url.username.length === 0 &&
      url.password.length === 0
    );
  } catch {
    return false;
  }
}

export const emailSchema = z
  .string({ error: 'Email is required' })
  .trim()
  .toLowerCase()
  .min(1, { error: 'Email is required' })
  .max(254, { error: 'Email must be at most 254 characters' })
  .refine(isValidEmailAddress, { error: 'Enter a valid email address' });

/**
 * Password policy for new passwords (registration, change-password and reset).
 * Sign-in uses `loginPasswordSchema` so policy changes never lock out existing accounts.
 */
export const passwordSchema = z
  .string({ error: 'Password is required' })
  .min(PASSWORD_MIN_LENGTH, {
    error: `Password must be at least ${PASSWORD_MIN_LENGTH} characters`,
  })
  .max(PASSWORD_MAX_LENGTH, {
    error: `Password must be at most ${PASSWORD_MAX_LENGTH} characters`,
  })
  .regex(/[A-Z]/, { error: 'Password must include at least one uppercase letter' })
  .regex(/[a-z]/, { error: 'Password must include at least one lowercase letter' });

export const loginPasswordSchema = z
  .string({ error: 'Password is required' })
  .min(1, { error: 'Password is required' })
  .max(PASSWORD_MAX_LENGTH, {
    error: `Password must be at most ${PASSWORD_MAX_LENGTH} characters`,
  });

export const nameSchema = z
  .string({ error: 'Name is required' })
  .trim()
  .min(2, { error: 'Name must be at least 2 characters' })
  .max(80, { error: 'Name must be at most 80 characters' });

export const phoneSchema = z
  .string({ error: 'Phone number must be a string' })
  .trim()
  .refine(isValidPhoneNumber, {
    error: 'Phone number must contain 7-15 digits',
  });

export const addressSchema = z
  .string({ error: 'Address must be a string' })
  .trim()
  .min(1, { error: 'Address cannot be empty' })
  .max(500, { error: 'Address must be at most 500 characters' });

export const profileImageSchema = z
  .string({ error: 'Profile image URL must be a string' })
  .trim()
  .min(1, { error: 'Profile image URL cannot be empty' })
  .max(2048, { error: 'Profile image URL must be at most 2048 characters' })
  .refine(isHttpUrl, { error: 'Profile image must be a valid http(s) URL' });

export const businessNameSchema = z
  .string({ error: 'Business name must be a string' })
  .trim()
  .min(2, { error: 'Business name must be at least 2 characters' })
  .max(100, { error: 'Business name must be at most 100 characters' });

export const businessDescriptionSchema = z
  .string({ error: 'Business description must be a string' })
  .trim()
  .min(1, { error: 'Business description cannot be empty' })
  .max(2000, { error: 'Business description must be at most 2000 characters' });

export const registrationRoleSchema = z.enum(REGISTRATION_ROLES, {
  error: 'Role must be either user or seller',
});

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  role: registrationRoleSchema.default('user'),
  image: profileImageSchema.nullable().optional(),
  phone: phoneSchema.nullable().optional(),
  address: addressSchema.nullable().optional(),
  businessName: businessNameSchema.nullable().optional(),
  businessDescription: businessDescriptionSchema.nullable().optional(),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: loginPasswordSchema,
  rememberMe: z.boolean().optional(),
});

export const profileUpdateSchema = z
  .object({
    name: nameSchema.optional(),
    image: profileImageSchema.nullable().optional(),
    phone: phoneSchema.nullable().optional(),
    address: addressSchema.nullable().optional(),
    businessName: businessNameSchema.nullable().optional(),
    businessDescription: businessDescriptionSchema.nullable().optional(),
  })
  .refine((value) => Object.values(value).some((field) => field !== undefined), {
    message: 'Provide at least one profile field to update',
  });

export const changePasswordSchema = z.object({
  currentPassword: loginPasswordSchema,
  newPassword: passwordSchema,
  revokeOtherSessions: z.boolean().optional(),
});

export type RegisterInput = z.input<typeof registerSchema>;
export type RegisterValues = z.output<typeof registerSchema>;
export type LoginInput = z.input<typeof loginSchema>;
export type LoginValues = z.output<typeof loginSchema>;
export type ProfileUpdateInput = z.input<typeof profileUpdateSchema>;
export type ProfileUpdateValues = z.output<typeof profileUpdateSchema>;
export type ChangePasswordInput = z.input<typeof changePasswordSchema>;
export type ChangePasswordValues = z.output<typeof changePasswordSchema>;
