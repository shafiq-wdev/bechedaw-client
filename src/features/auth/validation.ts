import { z } from 'zod';
import {
  emailSchema,
  isHttpUrl,
  loginPasswordSchema,
  nameSchema,
  passwordSchema,
  registrationRoleSchema,
} from '@/lib/validations/auth';

/** Sign-in form schema (keeps legacy password acceptance while validating email). */
export const loginFormSchema = z.object({
  email: emailSchema,
  password: loginPasswordSchema,
  rememberMe: z.boolean().optional(),
});

export type LoginFormInput = z.input<typeof loginFormSchema>;
export type LoginFormValues = z.output<typeof loginFormSchema>;

/** Registration form schema: buyer/seller role selection plus optional avatar URL. */
export const registerFormSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z
      .string({ error: 'Confirm your password' })
      .min(1, { error: 'Confirm your password' }),
    role: registrationRoleSchema.default('user'),
    image: z
      .string({ error: 'Profile image URL must be a string' })
      .trim()
      .max(2048, { error: 'Profile image URL must be at most 2048 characters' })
      .refine((value) => value.length === 0 || isHttpUrl(value), {
        error: 'Enter a valid http(s) image URL, or leave this empty',
      })
      .optional(),
  })
  .superRefine((values, ctx) => {
    if (values.password !== values.confirmPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: 'Passwords do not match',
      });
    }
  });

export type RegisterFormInput = z.input<typeof registerFormSchema>;
export type RegisterFormValues = z.output<typeof registerFormSchema>;
