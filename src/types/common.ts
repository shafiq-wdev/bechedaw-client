/** Shared pagination metadata returned by list endpoints (`docs/api/api-contract.md`). */
export interface PaginationMeta {
  readonly page: number;
  readonly limit: number;
  readonly total: number;
  readonly totalPages: number;
}

/** Standard `{ data, meta }` list response payload. */
export interface PaginatedResult<T, TMeta = PaginationMeta> {
  readonly data: readonly T[];
  readonly meta: TMeta;
}
