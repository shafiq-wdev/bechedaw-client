import { getPublicEnv, normalizeHttpOrigin } from '@/lib/env';

export type ServerNodeEnv = 'development' | 'test' | 'production';

export interface ServerEnv {
  readonly NODE_ENV: ServerNodeEnv;
  readonly BETTER_AUTH_SECRET: string;
  readonly BETTER_AUTH_URL: string;
  readonly BETTER_AUTH_JWT_AUDIENCE: string;
  readonly MONGODB_URI: string;
  readonly MONGODB_DB_NAME: string;
  readonly GOOGLE_CLIENT_ID?: string;
  readonly GOOGLE_CLIENT_SECRET?: string;
}

const NODE_ENVS: readonly ServerNodeEnv[] = ['development', 'test', 'production'];
const MONGODB_URI_PATTERN = /^mongodb(?:\+srv)?:\/\/\S+$/;
const MONGODB_DB_NAME_PATTERN = /^[^/\\. "$*<>:|?]{1,64}$/;
const JWT_AUDIENCE_PATTERN = /^\S{1,200}$/;

let cachedServerEnv: ServerEnv | undefined;

function invalidServerEnv(names: string[]): never {
  throw new Error(
    `Invalid server environment configuration: ${names.join(', ')}. Check client/.env.example.`,
  );
}

function readTrimmed(value: string | undefined): string {
  return value === undefined ? '' : value.trim();
}

function readOptional(value: string | undefined): string | undefined {
  const trimmed = readTrimmed(value);
  return trimmed.length === 0 ? undefined : trimmed;
}

/**
 * Validate server-only BetterAuth environment variables lazily so importing
 * this module during `next build` never requires runtime secrets.
 * Error messages list variable names only, never values.
 */
export function getServerEnv(): ServerEnv {
  if (cachedServerEnv !== undefined) {
    return cachedServerEnv;
  }

  const invalid: string[] = [];

  const rawNodeEnv = readTrimmed(process.env.NODE_ENV) || 'development';
  const nodeEnv = (NODE_ENVS as readonly string[]).includes(rawNodeEnv)
    ? (rawNodeEnv as ServerNodeEnv)
    : null;
  if (nodeEnv === null) {
    invalid.push('NODE_ENV');
  }
  const production = (nodeEnv ?? rawNodeEnv) === 'production';

  const secret = process.env.BETTER_AUTH_SECRET ?? '';
  if (secret.length < 32) {
    invalid.push('BETTER_AUTH_SECRET');
  }

  const rawAuthUrl = readTrimmed(process.env.BETTER_AUTH_URL);
  const authUrl = normalizeHttpOrigin(rawAuthUrl, production);
  if (authUrl === null) {
    invalid.push('BETTER_AUTH_URL');
  }

  const audience = process.env.BETTER_AUTH_JWT_AUDIENCE ?? '';
  if (!JWT_AUDIENCE_PATTERN.test(audience)) {
    invalid.push('BETTER_AUTH_JWT_AUDIENCE');
  }

  const mongodbUri = readTrimmed(process.env.MONGODB_URI);
  if (!MONGODB_URI_PATTERN.test(mongodbUri)) {
    invalid.push('MONGODB_URI');
  }

  const mongodbDbName = readTrimmed(process.env.MONGODB_DB_NAME);
  if (!MONGODB_DB_NAME_PATTERN.test(mongodbDbName)) {
    invalid.push('MONGODB_DB_NAME');
  }

  const googleClientId = readOptional(process.env.GOOGLE_CLIENT_ID);
  const googleClientSecret = readOptional(process.env.GOOGLE_CLIENT_SECRET);
  if ((googleClientId === undefined) !== (googleClientSecret === undefined)) {
    invalid.push('GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET');
  }

  if (invalid.length > 0 || nodeEnv === null || authUrl === null) {
    invalidServerEnv(invalid);
  }

  let publicAppUrl: string;
  try {
    publicAppUrl = getPublicEnv().NEXT_PUBLIC_APP_URL;
  } catch {
    invalidServerEnv(['NEXT_PUBLIC_APP_URL']);
  }

  if (authUrl !== publicAppUrl) {
    invalidServerEnv(['BETTER_AUTH_URL', 'NEXT_PUBLIC_APP_URL']);
  }

  const parsed: ServerEnv = Object.freeze({
    NODE_ENV: nodeEnv,
    BETTER_AUTH_SECRET: secret,
    BETTER_AUTH_URL: authUrl,
    BETTER_AUTH_JWT_AUDIENCE: audience,
    MONGODB_URI: mongodbUri,
    MONGODB_DB_NAME: mongodbDbName,
    ...(googleClientId !== undefined && googleClientSecret !== undefined
      ? { GOOGLE_CLIENT_ID: googleClientId, GOOGLE_CLIENT_SECRET: googleClientSecret }
      : {}),
  });
  cachedServerEnv = parsed;
  return parsed;
}
