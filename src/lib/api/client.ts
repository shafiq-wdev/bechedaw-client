import { clearToken, getToken, refreshToken } from '@/lib/auth/token-store';
import { sanitizeNextPath } from '@/lib/auth/redirects';
import { ApiError, isApiError, type ApiErrorDetail } from './errors';
import {
  fetchWithNetworkError,
  parseSuccessResponse,
  prepareBody,
  buildApiUrl,
  type ApiQuery,
  type ApiQueryValue,
  type ApiSuccessEnvelope,
} from './shared';

export { ApiError, isApiError };
export type { ApiErrorDetail, ApiQuery, ApiQueryValue, ApiSuccessEnvelope };

export const AUTH_CLEARED_EVENT = 'bechedaw:auth-cleared';

export type ApiHttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiRequestOptions<TBody = unknown> {
  readonly method?: ApiHttpMethod;
  readonly body?: TBody;
  readonly query?: ApiQuery;
  readonly headers?: HeadersInit;
  /** Defaults to true. Pass false for public endpoints to omit Bearer auth. */
  readonly auth?: boolean;
  readonly signal?: AbortSignal;
  readonly cache?: RequestCache;
}

function notifyAuthCleared(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_CLEARED_EVENT));
  }
}

function redirectToLogin(): void {
  if (typeof window === 'undefined') {
    return;
  }
  const currentPath = `${window.location.pathname}${window.location.search}`;
  const safeNext = sanitizeNextPath(currentPath);
  if (safeNext === null) {
    return;
  }
  window.location.replace(`/login?next=${encodeURIComponent(safeNext)}`);
}

function handleAuthFailure(): void {
  clearToken();
  notifyAuthCleared();
  redirectToLogin();
}

async function performRequest(
  url: string,
  method: ApiHttpMethod,
  headers: Headers,
  body: BodyInit | undefined,
  options: ApiRequestOptions<unknown>,
  token: string | null,
): Promise<Response> {
  const requestHeaders = new Headers(headers);
  if (token !== null) {
    requestHeaders.set('Authorization', `Bearer ${token}`);
  }
  requestHeaders.set('Accept', 'application/json');

  return fetchWithNetworkError(url, {
    method,
    headers: requestHeaders,
    body,
    credentials: 'omit',
    cache: options.cache ?? 'no-store',
    signal: options.signal,
  });
}

/**
 * Call the Express domain API with the in-memory JWT. By default requires
 * authentication, omits cookies, retries once after a 401 with a freshly
 * fetched token, and throws a typed `ApiError` for non-2xx/invalid responses.
 */
export async function apiRequest<TData, TMeta = unknown, TBody = unknown>(
  path: string,
  options: ApiRequestOptions<TBody> = {},
): Promise<ApiSuccessEnvelope<TData, TMeta>> {
  const authRequired = options.auth !== false;
  const method = options.method ?? (options.body === undefined ? 'GET' : 'POST');
  const url = buildApiUrl(path, options.query);
  const headers = new Headers(options.headers);
  const body = prepareBody(options.body, headers);

  let token: string | null = null;
  if (authRequired) {
    token = getToken();
    if (token === null) {
      token = await refreshToken();
      if (token === null) {
        handleAuthFailure();
        throw new ApiError(401, 'UNAUTHENTICATED', 'Authentication required');
      }
    }
  }

  let response = await performRequest(
    url,
    method,
    headers,
    body,
    options as ApiRequestOptions<unknown>,
    token,
  );

  if (authRequired && response.status === 401) {
    const refreshedToken = await refreshToken();
    if (refreshedToken === null) {
      handleAuthFailure();
      throw new ApiError(401, 'UNAUTHENTICATED', 'Authentication required');
    }

    response = await performRequest(
      url,
      method,
      headers,
      body,
      options as ApiRequestOptions<unknown>,
      refreshedToken,
    );

    if (response.status === 401) {
      handleAuthFailure();
    }
  }

  return parseSuccessResponse<TData, TMeta>(response);
}

type OptionsWithoutBody = Omit<ApiRequestOptions<never>, 'method' | 'body'>;

/** Convenience method wrappers around `apiRequest`. */
export const apiClient = {
  request: apiRequest,
  get<TData, TMeta = unknown>(path: string, options: OptionsWithoutBody = {}) {
    return apiRequest<TData, TMeta>(path, { ...options, method: 'GET' });
  },
  post<TData, TMeta = unknown, TBody = unknown>(
    path: string,
    body?: TBody,
    options: OptionsWithoutBody = {},
  ) {
    return apiRequest<TData, TMeta, TBody>(path, { ...options, method: 'POST', body });
  },
  put<TData, TMeta = unknown, TBody = unknown>(
    path: string,
    body?: TBody,
    options: OptionsWithoutBody = {},
  ) {
    return apiRequest<TData, TMeta, TBody>(path, { ...options, method: 'PUT', body });
  },
  patch<TData, TMeta = unknown, TBody = unknown>(
    path: string,
    body?: TBody,
    options: OptionsWithoutBody = {},
  ) {
    return apiRequest<TData, TMeta, TBody>(path, { ...options, method: 'PATCH', body });
  },
  delete<TData, TMeta = unknown>(path: string, options: OptionsWithoutBody = {}) {
    return apiRequest<TData, TMeta>(path, { ...options, method: 'DELETE' });
  },
};
