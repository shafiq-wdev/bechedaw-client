import { apiClient } from '@/lib/api/client';
import type { PaginationMeta } from '@/types/common';
import type { SellerDashboardOverviewDto } from '@/types/dashboard';
import type {
  CreateListingInput,
  ListSellerListingsQuery,
  SellerListingDto,
  UpdateSellerListingInput,
} from '@/types/listing';
import type { ListSellerOrdersQuery, OrderDetailDto, SellerOrderSummaryDto } from '@/types/order';

export interface SellerListingsResult {
  readonly data: readonly SellerListingDto[];
  readonly meta: PaginationMeta;
}

export interface SellerOrdersResult {
  readonly data: readonly SellerOrderSummaryDto[];
  readonly meta: PaginationMeta;
}

function fallbackMeta(
  page: number | undefined,
  limit: number | undefined,
  total: number,
): PaginationMeta {
  const resolvedLimit = limit ?? 20;
  return {
    page: page ?? 1,
    limit: resolvedLimit,
    total,
    totalPages: total === 0 ? 0 : Math.ceil(total / resolvedLimit),
  };
}

/** Load the approved seller's dashboard metrics, recent orders and monthly sales. */
export async function getSellerDashboardOverview(
  signal?: AbortSignal,
): Promise<SellerDashboardOverviewDto> {
  const response = await apiClient.get<SellerDashboardOverviewDto>('/dashboard/seller/overview', {
    signal,
  });
  return response.data;
}

/** List the approved seller's own listings with server-side filters and paging. */
export async function getSellerListings(
  query: ListSellerListingsQuery = {},
  signal?: AbortSignal,
): Promise<SellerListingsResult> {
  const response = await apiClient.get<SellerListingDto[], PaginationMeta>('/seller/listings', {
    query: {
      status: query.status,
      q: query.q,
      sort: query.sort,
      page: query.page,
      limit: query.limit,
    },
    signal,
  });

  return {
    data: response.data,
    meta: response.meta ?? fallbackMeta(query.page, query.limit, response.data.length),
  };
}

/** Load one seller-owned listing in any status. */
export async function getSellerListing(
  listingId: string,
  signal?: AbortSignal,
): Promise<SellerListingDto> {
  const response = await apiClient.get<SellerListingDto>(
    `/seller/listings/${encodeURIComponent(listingId)}`,
    { signal },
  );
  return response.data;
}

/** Create a listing; the backend always saves new listings as pending review. */
export async function createSellerListing(input: CreateListingInput): Promise<SellerListingDto> {
  const response = await apiClient.post<SellerListingDto, unknown, CreateListingInput>(
    '/seller/listings',
    input,
  );
  return response.data;
}

/** Update a seller-owned listing with a partial payload. */
export async function updateSellerListing(
  listingId: string,
  input: UpdateSellerListingInput,
): Promise<SellerListingDto> {
  const response = await apiClient.patch<SellerListingDto, unknown, UpdateSellerListingInput>(
    `/seller/listings/${encodeURIComponent(listingId)}`,
    input,
  );
  return response.data;
}

/** Delete a seller-owned listing (`204`; the backend archives when orders exist). */
export async function deleteSellerListing(listingId: string): Promise<void> {
  await apiClient.delete<void>(`/seller/listings/${encodeURIComponent(listingId)}`);
}

/** List the approved seller's sales with server-side filters and paging. */
export async function getSellerOrders(
  query: ListSellerOrdersQuery = {},
  signal?: AbortSignal,
): Promise<SellerOrdersResult> {
  const response = await apiClient.get<SellerOrderSummaryDto[], PaginationMeta>('/seller/orders', {
    query: {
      status: query.status,
      paymentStatus: query.paymentStatus,
      q: query.q,
      sort: query.sort,
      page: query.page,
      limit: query.limit,
    },
    signal,
  });

  return {
    data: response.data,
    meta: response.meta ?? fallbackMeta(query.page, query.limit, response.data.length),
  };
}

/** Load one sale with buyer, address, timeline and available seller actions. */
export async function getSellerOrder(
  orderId: string,
  signal?: AbortSignal,
): Promise<OrderDetailDto> {
  const response = await apiClient.get<OrderDetailDto>(
    `/seller/orders/${encodeURIComponent(orderId)}`,
    { signal },
  );
  return response.data;
}

/** Mark a paid, confirmed sale as shipped, optionally recording a shipping note. */
export async function shipSellerOrder(orderId: string, note?: string): Promise<OrderDetailDto> {
  const trimmed = note?.trim() ?? '';
  const body = trimmed.length > 0 ? { note: trimmed } : {};
  const response = await apiClient.patch<OrderDetailDto, unknown, typeof body>(
    `/seller/orders/${encodeURIComponent(orderId)}/ship`,
    body,
  );
  return response.data;
}

/** Mark a shipped, paid sale as delivered. */
export async function deliverSellerOrder(orderId: string): Promise<OrderDetailDto> {
  const response = await apiClient.patch<OrderDetailDto, unknown, undefined>(
    `/seller/orders/${encodeURIComponent(orderId)}/deliver`,
  );
  return response.data;
}
