const PAYMENT_PROVIDERS = ['sslcommerz', 'stripe'] as const;

export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

export interface PublicEnv {
  readonly NEXT_PUBLIC_APP_URL: string;
  readonly NEXT_PUBLIC_API_BASE_URL: string;
  readonly NEXT_PUBLIC_PAYMENT_PROVIDER: PaymentProvider;
}

const API_BASE_PATH_SUFFIX = '/api/v1';

let cachedPublicEnv: PublicEnv | undefined;

function invalidEnv(names: string[]): never {
  throw new Error(
    `Invalid public environment configuration: ${names.join(', ')}. Check client/.env.example.`,
  );
}

function isProduction(): boolean {
  return process.env.NODE_ENV === 'production';
}

function readRaw(value: string | undefined): string {
  return value === undefined ? '' : value.trim();
}

/**
 * Validate and normalize an http(s) origin. Returns `null` when invalid.
 * Never include the rejected value in caller-facing errors.
 */
export function normalizeHttpOrigin(raw: string, requireHttps: boolean): string | null {
  if (raw.length === 0 || raw !== raw.trim()) {
    return null;
  }
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return null;
  }
  if (requireHttps && url.protocol !== 'https:') {
    return null;
  }
  if (url.username.length > 0 || url.password.length > 0) {
    return null;
  }
  if (url.search.length > 0 || url.hash.length > 0) {
    return null;
  }
  if (url.pathname !== '/') {
    return null;
  }
  return url.origin.toLowerCase();
}

/**
 * Resolve and validate the public environment lazily. The literal
 * `process.env.NEXT_PUBLIC_*` accesses allow Next.js to inline these values
 * into the browser bundle.
 */
export function getPublicEnv(): PublicEnv {
  if (cachedPublicEnv !== undefined) {
    return cachedPublicEnv;
  }

  const invalid: string[] = [];
  const production = isProduction();

  const appUrl = normalizeHttpOrigin(readRaw(process.env.NEXT_PUBLIC_APP_URL), production);
  if (appUrl === null) {
    invalid.push('NEXT_PUBLIC_APP_URL');
  }

  const rawApiBaseUrl = readRaw(process.env.NEXT_PUBLIC_API_BASE_URL);
  let apiBaseUrl: string | null = null;
  if (rawApiBaseUrl.length > 0) {
    try {
      const url = new URL(rawApiBaseUrl);
      const validProtocol = url.protocol === 'http:' || url.protocol === 'https:';
      const validHttps = !production || url.protocol === 'https:';
      const noCredentials = url.username.length === 0 && url.password.length === 0;
      const noQueryOrHash = url.search.length === 0 && url.hash.length === 0;
      const pathname = url.pathname.replace(/\/+$/, '');
      const validPath = pathname.endsWith(API_BASE_PATH_SUFFIX);
      if (validProtocol && validHttps && noCredentials && noQueryOrHash && validPath) {
        apiBaseUrl = `${url.origin.toLowerCase()}${pathname}`;
      }
    } catch {
      apiBaseUrl = null;
    }
  }
  if (apiBaseUrl === null) {
    invalid.push('NEXT_PUBLIC_API_BASE_URL');
  }

  const rawPaymentProvider = readRaw(process.env.NEXT_PUBLIC_PAYMENT_PROVIDER).toLowerCase();
  const paymentProvider = (PAYMENT_PROVIDERS as readonly string[]).includes(rawPaymentProvider)
    ? (rawPaymentProvider as PaymentProvider)
    : null;
  if (paymentProvider === null) {
    invalid.push('NEXT_PUBLIC_PAYMENT_PROVIDER');
  }

  if (invalid.length > 0 || appUrl === null || apiBaseUrl === null || paymentProvider === null) {
    invalidEnv(invalid);
  }

  const parsed: PublicEnv = Object.freeze({
    NEXT_PUBLIC_APP_URL: appUrl,
    NEXT_PUBLIC_API_BASE_URL: apiBaseUrl,
    NEXT_PUBLIC_PAYMENT_PROVIDER: paymentProvider,
  });
  cachedPublicEnv = parsed;
  return parsed;
}
