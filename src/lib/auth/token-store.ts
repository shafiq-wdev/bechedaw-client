const TOKEN_ENDPOINT = '/api/auth/token';
const EXPIRY_SKEW_MS = 30_000;
const REFRESH_TIMEOUT_MS = 10_000;

let token: string | null = null;
let expiresAtMs: number | null = null;
let generation = 0;
let inFlightRefresh: Promise<string | null> | null = null;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Decode the `exp` claim without verifying the signature (the API does that). */
function readJwtExpiryMs(jwt: string): number | null {
  const parts = jwt.split('.');
  if (parts.length !== 3) {
    return null;
  }
  try {
    const base64Url = parts[1];
    if (base64Url === undefined || base64Url.length === 0) {
      return null;
    }
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    const payload: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!isRecord(payload) || typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) {
      return null;
    }
    return payload.exp * 1000;
  } catch {
    return null;
  }
}

function clearState(): void {
  token = null;
  expiresAtMs = null;
  generation += 1;
}

function isFresh(): boolean {
  if (token === null) {
    return false;
  }
  if (expiresAtMs !== null && Date.now() >= expiresAtMs - EXPIRY_SKEW_MS) {
    return false;
  }
  return true;
}

/**
 * Return the in-memory JWT when present and not close to expiry.
 * Never reads/writes localStorage, sessionStorage or document.cookie.
 */
export function getToken(): string | null {
  return isFresh() ? token : null;
}

/** Store a JWT in memory (used after a successful token fetch or by tests). */
export function setToken(nextToken: string): void {
  if (typeof nextToken !== 'string' || nextToken.length === 0) {
    clearToken();
    return;
  }
  token = nextToken;
  expiresAtMs = readJwtExpiryMs(nextToken);
  generation += 1;
}

/** Remove the in-memory JWT and invalidate any older in-flight request. */
export function clearToken(): void {
  clearState();
  inFlightRefresh = null;
}

async function fetchToken(signal: AbortSignal): Promise<string | null> {
  const response = await fetch(TOKEN_ENDPOINT, {
    method: 'GET',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { Accept: 'application/json' },
    signal,
  });
  if (!response.ok) {
    return null;
  }
  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  if (!contentType.includes('application/json')) {
    return null;
  }
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return null;
  }
  if (!isRecord(payload) || typeof payload.token !== 'string' || payload.token.length === 0) {
    return null;
  }
  return payload.token;
}

/**
 * Fetch a fresh JWT from the same-origin BetterAuth endpoint using the
 * HttpOnly session cookie. Concurrent callers share a single in-flight request.
 * The result is stored only when no logout/clear happened while it was in flight.
 */
export function refreshToken(): Promise<string | null> {
  if (inFlightRefresh !== null) {
    return inFlightRefresh;
  }

  const requestGeneration = generation;
  const request = (async (): Promise<string | null> => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REFRESH_TIMEOUT_MS);
    try {
      const nextToken = await fetchToken(controller.signal);
      if (generation !== requestGeneration) {
        return null;
      }
      if (nextToken === null) {
        clearState();
        return null;
      }
      token = nextToken;
      expiresAtMs = readJwtExpiryMs(nextToken);
      return nextToken;
    } catch {
      if (generation === requestGeneration) {
        clearState();
      }
      return null;
    } finally {
      clearTimeout(timeout);
    }
  })();

  inFlightRefresh = request;
  void request.finally(() => {
    if (inFlightRefresh === request) {
      inFlightRefresh = null;
    }
  });
  return request;
}
