import 'dotenv/config';
import { z } from 'zod';

/** Treat empty env values (e.g. `KEY=` in .env) as "not provided". */
const emptyToUndefined = (value: unknown): unknown => (value === '' ? undefined : value);

const optionalUrl = z.preprocess(emptyToUndefined, z.url().optional());
const optionalString = z.preprocess(emptyToUndefined, z.string().min(1).optional());
const optionalEmail = z.preprocess(emptyToUndefined, z.email().optional());
const optionalPositiveInt = z.preprocess(
  emptyToUndefined,
  z.coerce.number().int().positive().optional(),
);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  API_BASE_URL: z.url().default('http://localhost:4000'),
  MONGODB_URI: z.string().min(1),
  MONGODB_DB_NAME: z.string().min(1).default('bechedaw'),
  CLIENT_ORIGINS: z.string().min(1).default('http://localhost:3000'),

  BETTER_AUTH_JWKS_URL: optionalUrl,
  BETTER_AUTH_ISSUER: optionalString,
  BETTER_AUTH_AUDIENCE: optionalString,

  PAYMENT_PROVIDER: z.preprocess(emptyToUndefined, z.enum(['stripe', 'sslcommerz']).optional()),
  AI_PROVIDER: optionalString,
  GEMINI_API_KEY: optionalString,
  GEMINI_MODEL: optionalString,
  STORAGE_PROVIDER: optionalString,

  ADMIN_SEED_EMAIL: optionalEmail,
  ADMIN_SEED_PASSWORD: optionalString,

  RATE_LIMIT_WINDOW_MS: optionalPositiveInt,
  RATE_LIMIT_MAX: optionalPositiveInt,
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join('.') || '(env)'}: ${issue.message}`)
    .join('; ');
  throw new Error(`Invalid environment configuration — ${details}`);
}

export const env = parsed.data;
export type Env = typeof env;
