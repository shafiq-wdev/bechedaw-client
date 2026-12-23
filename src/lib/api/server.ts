import {
  buildApiUrl,
  fetchWithNetworkError,
  parseSuccessResponse,
  type ApiQuery,
  type ApiSuccessEnvelope,
} from './shared';

export interface PublicApiRequestOptions {
  readonly query?: ApiQuery;
  readonly headers?: HeadersInit;
  readonly signal?: AbortSignal;
  /** Seconds to cache the response in the Next.js Data Cache. Use `false` to opt out. */
  readonly revalidate?: number | false;
  readonly tags?: readonly string[];
}

/**
 * Server-component fetch helper for public `/api/v1/*` endpoints.
 *
 * Never reads cookies, tokens or server secrets: public pages must stay
 * cacheable and anonymous. Responses use the canonical `{ success, data }`
 * envelope and throw the same typed `ApiError` as the browser client.
 */
export async function publicApiGet<TData, TMeta = unknown>(
  path: string,
  options: PublicApiRequestOptions = {},
): Promise<ApiSuccessEnvelope<TData, TMeta>> {
  const url = buildApiUrl(path, options.query);
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');

  const revalidate = options.revalidate ?? 300;
  const response = await fetchWithNetworkError(url, {
    method: 'GET',
    headers,
    credentials: 'omit',
    signal: options.signal,
    ...(revalidate === false
      ? { cache: 'no-store' as const }
      : {
          next: {
            revalidate,
            ...(options.tags !== undefined ? { tags: [...options.tags] } : {}),
          },
        }),
  });

  return parseSuccessResponse<TData, TMeta>(response);
}
