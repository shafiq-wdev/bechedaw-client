import { getPublicEnv } from '@/lib/env';
import { ApiError, type ApiErrorDetail } from './errors';

export type ApiQueryValue =
  | string
  | number
  | boolean
  | Date
  | null
  | undefined
  | readonly (string | number | boolean | Date | null | undefined)[];

export type ApiQuery = Record<string, ApiQueryValue>;

export interface ApiSuccessEnvelope<TData, TMeta = unknown> {
  readonly success: true;
  readonly data: TData;
  readonly meta?: TMeta;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function appendQueryValue(params: URLSearchParams, key: string, value: unknown): void {
  if (value === undefined || value === null) {
    return;
  }
  if (value instanceof Date) {
    params.append(key, value.toISOString());
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      appendQueryValue(params, key, item);
    }
    return;
  }
  params.append(key, String(value));
}

/** Resolve an API path against `NEXT_PUBLIC_API_BASE_URL` and serialize query params. */
export function buildApiUrl(path: string, query?: ApiQuery): string {
  const baseUrl = getPublicEnv().NEXT_PUBLIC_API_BASE_URL;
  const trimmedPath = path.trim();
  if (trimmedPath.length === 0) {
    throw new Error('API path is required');
  }
  const normalizedPath = trimmedPath.startsWith('/') ? trimmedPath : `/${trimmedPath}`;
  let url = `${baseUrl}${normalizedPath}`;

  if (query !== undefined) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      appendQueryValue(params, key, value);
    }
    const queryString = params.toString();
    if (queryString.length > 0) {
      url += `${url.includes('?') ? '&' : '?'}${queryString}`;
    }
  }
  return url;
}

export function prepareBody(body: unknown, headers: Headers): BodyInit | undefined {
  if (body === undefined || body === null) {
    return undefined;
  }
  if (typeof FormData !== 'undefined' && body instanceof FormData) {
    return body;
  }
  if (typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams) {
    return body;
  }
  if (typeof Blob !== 'undefined' && body instanceof Blob) {
    return body;
  }
  if (body instanceof ArrayBuffer || ArrayBuffer.isView(body)) {
    return body as unknown as BodyInit;
  }
  if (typeof body === 'string') {
    return body;
  }
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return JSON.stringify(body);
}

/** Extract a filename from a `Content-Disposition` header, preferring RFC 5987 `filename*`. */
export function parseContentDispositionFilename(
  header: string | null | undefined,
): string | null {
  if (header === null || header === undefined || header.trim().length === 0) {
    return null;
  }

  const extendedMatch = /filename\*\s*=\s*([^;]+)/i.exec(header);
  if (extendedMatch?.[1] !== undefined) {
    const raw = extendedMatch[1].trim().replace(/^"|"$/g, '');
    const encoded = raw.includes("''") ? raw.slice(raw.indexOf("''") + 2) : raw;
    try {
      const decoded = decodeURIComponent(encoded).trim();
      if (decoded.length > 0) {
        return decoded;
      }
    } catch {
      // Fall back to the plain filename parameter when percent-decoding fails.
    }
  }

  const plainMatch = /filename\s*=\s*(?:"([^"]*)"|([^;]+))/i.exec(header);
  const plain = (plainMatch?.[1] ?? plainMatch?.[2] ?? '').trim();
  return plain.length > 0 ? plain : null;
}

export function requestIdFromResponse(response: Response): string | undefined {
  const requestId = response.headers.get('x-request-id')?.trim() ?? '';
  return requestId.length > 0 ? requestId : undefined;
}

export function invalidResponseError(
  status: number,
  response?: Response,
  message = 'The server returned an invalid response',
): ApiError {
  const requestId = response === undefined ? undefined : requestIdFromResponse(response);
  return new ApiError(status, 'INVALID_RESPONSE', message, { requestId });
}

function parseErrorDetails(value: unknown): ApiErrorDetail[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }
  const details: ApiErrorDetail[] = [];
  for (const item of value) {
    if (isRecord(item) && typeof item.field === 'string' && typeof item.message === 'string') {
      details.push({ field: item.field, message: item.message });
    }
  }
  return details.length > 0 ? details : undefined;
}

export function apiErrorFromEnvelope(value: unknown, response: Response): ApiError | null {
  if (!isRecord(value) || value.success !== false || !isRecord(value.error)) {
    return null;
  }
  const code = value.error.code;
  const message = value.error.message;
  if (typeof code !== 'string' || code.length === 0) {
    return null;
  }
  if (typeof message !== 'string' || message.length === 0) {
    return null;
  }
  const details = parseErrorDetails(value.error.details);
  const bodyRequestId =
    typeof value.requestId === 'string' && value.requestId.length > 0 ? value.requestId : undefined;
  const requestId = bodyRequestId ?? requestIdFromResponse(response);
  return new ApiError(response.status, code, message, { details, requestId });
}

async function readJson(response: Response): Promise<{ ok: true; value: unknown } | { ok: false }> {
  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  if (!contentType.includes('application/json')) {
    return { ok: false };
  }
  try {
    return { ok: true, value: await response.json() };
  } catch {
    return { ok: false };
  }
}

/** Parse a canonical `{ success, data, meta? }` response or throw a typed `ApiError`. */
export async function parseSuccessResponse<TData, TMeta>(
  response: Response,
): Promise<ApiSuccessEnvelope<TData, TMeta>> {
  if (response.status === 204) {
    return { success: true, data: undefined as TData };
  }

  const parsed = await readJson(response);
  if (!parsed.ok) {
    throw invalidResponseError(
      response.status,
      response,
      response.ok ? undefined : 'The server returned an invalid error response',
    );
  }

  if (!response.ok) {
    const apiError = apiErrorFromEnvelope(parsed.value, response);
    if (apiError !== null) {
      throw apiError;
    }
    throw invalidResponseError(
      response.status,
      response,
      'The server returned an invalid error response',
    );
  }

  if (
    !isRecord(parsed.value) ||
    parsed.value.success !== true ||
    !Object.prototype.hasOwnProperty.call(parsed.value, 'data')
  ) {
    throw invalidResponseError(response.status, response);
  }

  return {
    success: true,
    data: parsed.value.data as TData,
    ...(Object.prototype.hasOwnProperty.call(parsed.value, 'meta')
      ? { meta: parsed.value.meta as TMeta }
      : {}),
  };
}

export async function fetchWithNetworkError(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (error) {
    const aborted = error instanceof Error && error.name === 'AbortError';
    throw new ApiError(
      0,
      'NETWORK_ERROR',
      aborted
        ? 'The request was cancelled or timed out'
        : 'Unable to reach the server. Please try again.',
    );
  }
}
