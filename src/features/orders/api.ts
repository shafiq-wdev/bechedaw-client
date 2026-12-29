import { apiClient, apiDownload } from '@/lib/api/client';
import { sanitizeDownloadFilename, triggerBrowserDownload } from '@/lib/utils/download';
import type { PaginationMeta } from '@/types/common';
import type {
  CreateOrderInput,
  ListOrdersQuery,
  OrderDetailDto,
  OrderSummaryDto,
} from '@/types/order';

export interface BuyerOrdersResult {
  readonly data: readonly OrderSummaryDto[];
  readonly meta: PaginationMeta;
}

/** List the authenticated buyer's orders with server-side filters and paging. */
export async function getBuyerOrders(
  query: ListOrdersQuery = {},
  signal?: AbortSignal,
): Promise<BuyerOrdersResult> {
  const response = await apiClient.get<OrderSummaryDto[], PaginationMeta>('/orders', {
    query: {
      status: query.status,
      paymentStatus: query.paymentStatus,
      sort: query.sort,
      page: query.page,
      limit: query.limit,
    },
    signal,
  });

  const data = response.data;
  return {
    data,
    meta: response.meta ?? {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      total: data.length,
      totalPages: data.length > 0 ? 1 : 0,
    },
  };
}

/** Load one buyer order with timeline, address and available actions. */
export async function getBuyerOrder(
  orderId: string,
  signal?: AbortSignal,
): Promise<OrderDetailDto> {
  const response = await apiClient.get<OrderDetailDto>(`/orders/${encodeURIComponent(orderId)}`, {
    signal,
  });
  return response.data;
}

/** Reserve a listing and create a pending buyer order. */
export async function createOrder(input: CreateOrderInput): Promise<OrderDetailDto> {
  const response = await apiClient.post<OrderDetailDto, unknown, CreateOrderInput>(
    '/orders',
    input,
  );
  return response.data;
}

/** Cancel an unpaid pending order, optionally recording a reason. */
export async function cancelOrder(orderId: string, reason?: string): Promise<OrderDetailDto> {
  const body = reason !== undefined && reason.trim().length > 0 ? { reason: reason.trim() } : {};
  const response = await apiClient.patch<OrderDetailDto, unknown, typeof body>(
    `/orders/${encodeURIComponent(orderId)}/cancel`,
    body,
  );
  return response.data;
}

/** Confirm receipt of a shipped order. */
export async function deliverOrder(orderId: string): Promise<OrderDetailDto> {
  const response = await apiClient.patch<OrderDetailDto>(
    `/orders/${encodeURIComponent(orderId)}/deliver`,
  );
  return response.data;
}

/** Download the printable HTML receipt for the buyer's paid order. */
export async function downloadOrderReceipt(
  orderId: string,
  signal?: AbortSignal,
): Promise<string> {
  const result = await apiDownload(`/orders/${encodeURIComponent(orderId)}/receipt`, { signal });
  const filename = sanitizeDownloadFilename(
    result.filename ?? '',
    `bechedaw-receipt-${orderId}.html`,
  );
  triggerBrowserDownload(result.blob, filename);
  return filename;
}
