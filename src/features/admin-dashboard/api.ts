import { apiClient } from '@/lib/api/client';
import type {
  AdminListingDto,
  AdminSellerDetailDto,
  AdminSellerSummaryDto,
  AdminUserDetailDto,
  AdminUserDetailQuery,
  AdminUserDetailResponse,
  AdminUserSummaryDto,
  BanUserInput,
  CreateCategoryInput,
  DeleteListingInput,
  FeatureListingInput,
  ListAdminListingsQuery,
  ListAdminSellersQuery,
  ListAdminUsersQuery,
  AdminSellerDetailQuery,
  PromoteUserInput,
  RejectListingInput,
  UpdateCategoryInput,
  ListAdminOrdersQuery,
  ListAdminTransactionsQuery,
  AdminOrderDto,
} from '@/types/admin';
import type { CategoryDto } from '@/types/category';
import type { PaginationMeta } from '@/types/common';
import type { OrderPaymentStatus, OrderStatus } from '@/types/order';

export interface AdminUsersResult {
  readonly data: readonly AdminUserSummaryDto[];
  readonly meta: PaginationMeta;
}

export interface AdminSellersResult {
  readonly data: readonly AdminSellerSummaryDto[];
  readonly meta: PaginationMeta;
}

export interface AdminListingsResult {
  readonly data: readonly AdminListingDto[];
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

/** List buyer accounts with server-side search, sort and paging. */
export async function getAdminUsers(
  query: ListAdminUsersQuery = {},
  signal?: AbortSignal,
): Promise<AdminUsersResult> {
  const response = await apiClient.get<AdminUserSummaryDto[], PaginationMeta>('/admin/users', {
    query: {
      q: query.q,
      page: query.page,
      limit: query.limit,
      sort: query.sort,
    },
    signal,
  });

  return {
    data: response.data,
    meta: response.meta ?? fallbackMeta(query.page, query.limit, response.data.length),
  };
}

/** Load one buyer account with its paginated order history. */
export async function getAdminUser(
  userId: string,
  query: AdminUserDetailQuery = {},
  signal?: AbortSignal,
): Promise<AdminUserDetailResponse> {
  const response = await apiClient.get<AdminUserDetailResponse>(
    `/admin/users/${encodeURIComponent(userId)}`,
    {
      query: {
        ordersPage: query.ordersPage,
        ordersLimit: query.ordersLimit,
      },
      signal,
    },
  );
  return response.data;
}

/** Ban or unban a buyer account. */
export async function banAdminUser(
  userId: string,
  input: BanUserInput,
): Promise<AdminUserDetailDto> {
  const body: BanUserInput = {
    banned: input.banned,
    ...(input.reason !== undefined && input.reason.trim().length > 0
      ? { reason: input.reason.trim() }
      : {}),
  };
  const response = await apiClient.patch<AdminUserDetailDto, unknown, BanUserInput>(
    `/admin/users/${encodeURIComponent(userId)}/ban`,
    body,
  );
  return response.data;
}

/** Promote a buyer account to an approved seller. */
export async function promoteAdminUser(
  userId: string,
  input: PromoteUserInput = {},
): Promise<AdminUserDetailDto> {
  const note = input.note?.trim() ?? '';
  const body: PromoteUserInput = note.length > 0 ? { note } : {};
  const response = await apiClient.patch<AdminUserDetailDto, unknown, PromoteUserInput>(
    `/admin/users/${encodeURIComponent(userId)}/promote`,
    body,
  );
  return response.data;
}

/** List seller accounts with status filter, search, sort and paging. */
export async function getAdminSellers(
  query: ListAdminSellersQuery = {},
  signal?: AbortSignal,
): Promise<AdminSellersResult> {
  const response = await apiClient.get<AdminSellerSummaryDto[], PaginationMeta>('/admin/sellers', {
    query: {
      sellerStatus: query.sellerStatus,
      q: query.q,
      page: query.page,
      limit: query.limit,
      sort: query.sort,
    },
    signal,
  });

  return {
    data: response.data,
    meta: response.meta ?? fallbackMeta(query.page, query.limit, response.data.length),
  };
}

/** Load one seller with stats, paginated listings and paginated sales. */
export async function getAdminSellerDetail(
  sellerId: string,
  query: AdminSellerDetailQuery = {},
  signal?: AbortSignal,
): Promise<AdminSellerDetailDto> {
  const response = await apiClient.get<AdminSellerDetailDto>(
    `/admin/sellers/${encodeURIComponent(sellerId)}`,
    {
      query: {
        listingsPage: query.listingsPage,
        salesPage: query.salesPage,
      },
      signal,
    },
  );
  return response.data;
}

/** Approve a pending seller account. */
export async function approveAdminSeller(sellerId: string): Promise<AdminSellerSummaryDto> {
  const response = await apiClient.patch<AdminSellerSummaryDto>(
    `/admin/sellers/${encodeURIComponent(sellerId)}/approve`,
  );
  return response.data;
}

/** Ban or unban a seller account. */
export async function banAdminSeller(
  sellerId: string,
  input: BanUserInput,
): Promise<AdminSellerSummaryDto> {
  const body: BanUserInput = {
    banned: input.banned,
    ...(input.reason !== undefined && input.reason.trim().length > 0
      ? { reason: input.reason.trim() }
      : {}),
  };
  const response = await apiClient.patch<AdminSellerSummaryDto, unknown, BanUserInput>(
    `/admin/sellers/${encodeURIComponent(sellerId)}/ban`,
    body,
  );
  return response.data;
}

/** List all listings (including removed ones) with moderation filters. */
export async function getAdminListings(
  query: ListAdminListingsQuery = {},
  signal?: AbortSignal,
): Promise<AdminListingsResult> {
  const response = await apiClient.get<AdminListingDto[], PaginationMeta>('/admin/listings', {
    query: {
      status: query.status,
      categoryId: query.categoryId,
      sellerId: query.sellerId,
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

/** Load one listing with full moderation metadata. */
export async function getAdminListing(
  listingId: string,
  signal?: AbortSignal,
): Promise<AdminListingDto> {
  const response = await apiClient.get<AdminListingDto>(
    `/admin/listings/${encodeURIComponent(listingId)}`,
    { signal },
  );
  return response.data;
}

/** Approve a pending listing. */
export async function approveAdminListing(listingId: string): Promise<AdminListingDto> {
  const response = await apiClient.patch<AdminListingDto>(
    `/admin/listings/${encodeURIComponent(listingId)}/approve`,
  );
  return response.data;
}

/** Reject a pending listing with an optional reason. */
export async function rejectAdminListing(
  listingId: string,
  input: RejectListingInput = {},
): Promise<AdminListingDto> {
  const reason = input.reason?.trim() ?? '';
  const body: RejectListingInput = reason.length > 0 ? { reason } : {};
  const response = await apiClient.patch<AdminListingDto, unknown, RejectListingInput>(
    `/admin/listings/${encodeURIComponent(listingId)}/reject`,
    body,
  );
  return response.data;
}

/** Feature or unfeature a listing. */
export async function featureAdminListing(
  listingId: string,
  input: FeatureListingInput,
): Promise<AdminListingDto> {
  const response = await apiClient.patch<AdminListingDto, unknown, FeatureListingInput>(
    `/admin/listings/${encodeURIComponent(listingId)}/feature`,
    { isFeatured: input.isFeatured },
  );
  return response.data;
}

/** Soft-delete a listing with an optional reason. */
export async function deleteAdminListing(
  listingId: string,
  input: DeleteListingInput = {},
): Promise<void> {
  const reason = input.reason?.trim() ?? '';
  const body: DeleteListingInput = reason.length > 0 ? { reason } : {};
  await apiClient.request<void, unknown, DeleteListingInput>(
    `/admin/listings/${encodeURIComponent(listingId)}`,
    { method: 'DELETE', body },
  );
}

/** List every category, including inactive rows (admin only). */
export async function getAdminCategories(signal?: AbortSignal): Promise<CategoryDto[]> {
  const response = await apiClient.get<CategoryDto[]>('/categories', {
    query: { includeInactive: 'true' },
    signal,
  });
  return response.data;
}

/** Create a category. */
export async function createAdminCategory(input: CreateCategoryInput): Promise<CategoryDto> {
  const response = await apiClient.post<CategoryDto, unknown, CreateCategoryInput>(
    '/admin/categories',
    input,
  );
  return response.data;
}

/** Update a category with a partial payload. */
export async function updateAdminCategory(
  categoryId: string,
  input: UpdateCategoryInput,
): Promise<CategoryDto> {
  const response = await apiClient.patch<CategoryDto, unknown, UpdateCategoryInput>(
    `/admin/categories/${encodeURIComponent(categoryId)}`,
    input,
  );
  return response.data;
}

/** Delete an empty category. */
export async function deleteAdminCategory(categoryId: string): Promise<void> {
  await apiClient.delete<void>(`/admin/categories/${encodeURIComponent(categoryId)}`);
}

/** List admin orders with filtering and search. */
export async function listAdminOrders(
  query: ListAdminOrdersQuery = {},
  signal?: AbortSignal,
): Promise<{
  readonly orders: readonly {
    readonly id: string;
    readonly orderId: string;
    readonly buyer: {
      readonly id: string;
      readonly name: string;
      readonly email: string;
      readonly profileImage: string | null;
    };
    readonly seller: {
      readonly id: string;
      readonly businessName: string | null;
      readonly profileImage: string | null;
    };
    readonly amount: number;
    readonly currency: string;
    readonly status: string;
    readonly paymentStatus: string;
    readonly createdAt: string;
  }[];
  readonly meta: {
    readonly page: number;
    readonly limit: number;
    readonly total: number;
    readonly totalPages: number;
  };
}> {
  const response = await apiClient.get<{
    orders: readonly {
      readonly id: string;
      readonly orderId: string;
      readonly buyer: {
        readonly id: string;
        readonly name: string;
        readonly email: string;
        readonly profileImage: string | null;
      };
      readonly seller: {
        readonly id: string;
        readonly businessName: string | null;
        readonly profileImage: string | null;
      };
      readonly amount: number;
      readonly currency: string;
      readonly status: string;
      readonly paymentStatus: string;
      readonly createdAt: string;
    }[];
    meta: {
      readonly page: number;
      readonly limit: number;
      readonly total: number;
      readonly totalPages: number;
    };
  }>('/admin/orders', {
    query: {
      q: query.q,
      status: query.status,
      paymentStatus: query.paymentStatus,
      buyerId: query.buyerId,
      sellerId: query.sellerId,
      page: query.page,
      limit: query.limit,
      sort: query.sort,
    },
    signal,
  });

  return {
    data: response.data,
    meta: response.meta ?? {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      total: response.data?.length ?? 0,
      totalPages: 0,
    },
  };
}

/** Get admin order details. */
export async function getAdminOrder(
  orderId: string,
  signal?: AbortSignal,
): Promise<{
  readonly id: string;
  readonly orderId: string;
  readonly buyer: {
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly profileImage: string | null;
  };
  readonly seller: {
    readonly id: string;
    readonly businessName: string | null;
    readonly profileImage: string | null;
  };
  readonly listing: {
    readonly id: string;
    readonly title: string;
    readonly image: string | null;
  };
  readonly amount: number;
  readonly currency: string;
  readonly status: string;
  readonly paymentStatus: string;
  readonly shippingAddress: {
    readonly fullName: string;
    readonly line1: string;
    readonly city: string;
    readonly area?: string | null;
    readonly postalCode?: string | null;
    readonly notes?: string | null;
  };
  readonly createdAt: string;
  readonly confirmedAt?: string;
  readonly shippedAt?: string;
  readonly deliveredAt?: string;
  readonly cancelledAt?: string;
  readonly refundedAt?: string;
  readonly cancellationReason?: string;
  readonly refundReason?: string;
}> {
  const response = await apiClient.get<{
    id: string;
    orderId: string;
    buyer: {
      readonly id: string;
      readonly name: string;
      readonly email: string;
      readonly profileImage: string | null;
    };
    seller: {
      readonly id: string;
      readonly businessName: string | null;
      readonly profileImage: string | null;
    };
    listing: {
      readonly id: string;
      readonly title: string;
      readonly image: string | null;
    };
    amount: number;
    currency: string;
    status: string;
    paymentStatus: string;
    shippingAddress: {
      readonly fullName: string;
      readonly line1: string;
      readonly city: string;
      readonly area?: string | null;
      readonly postalCode?: string | null;
      readonly notes?: string | null;
    };
    createdAt: string;
    confirmedAt?: string;
    shippedAt?: string;
    deliveredAt?: string;
    cancelledAt?: string;
    refundedAt?: string;
    cancellationReason?: string;
    refundReason?: string;
  }>(`/admin/orders/${encodeURIComponent(orderId)}`, {
    signal,
  });

  return response.data;
}

/** Admin refund handler. */
export async function adminRefundOrder(
  orderId: string,
  input: { reason: string; refundAmount?: number },
  signal?: AbortSignal,
): Promise<{
  readonly id: string;
  readonly orderId: string;
  readonly refundStatus: string;
  readonly refundAmount: number;
  readonly refundedAt: string;
}> {
  const response = await apiClient.patch<{
    id: string;
    orderId: string;
    refundStatus: string;
    refundAmount: number;
    refundedAt: string;
  }>(`/admin/orders/${encodeURIComponent(orderId)}/refund`, {
    body: input,
    signal,
  });

  return response.data;
}

/** List admin transactions with filtering and search. */
export async function listAdminTransactions(
  query: ListAdminTransactionsQuery = {},
  signal?: AbortSignal,
): Promise<{
  readonly transactions: readonly {
    readonly id: string;
    readonly transactionId: string;
    readonly orderId: string;
    readonly buyer: {
      readonly id: string;
      readonly name: string;
      readonly email: string;
      readonly profileImage: string | null;
    };
    readonly seller: {
      readonly id: string;
      readonly businessName: string | null;
      readonly profileImage: string | null;
    };
    readonly amount: number;
    readonly currency: string;
    readonly method: string;
    readonly status: string;
    readonly createdAt: string;
  }[];
  readonly meta: {
    readonly page: number;
    readonly limit: number;
    readonly total: number;
    readonly totalPages: number;
  };
}> {
  const response = await apiClient.get<{
    transactions: readonly {
      readonly id: string;
      readonly transactionId: string;
      readonly orderId: string;
      readonly buyer: {
        readonly id: string;
        readonly name: string;
        readonly email: string;
        readonly profileImage: string | null;
      };
      readonly seller: {
        readonly id: string;
        readonly businessName: string | null;
        readonly profileImage: string | null;
      };
      readonly amount: number;
      readonly currency: string;
      readonly method: string;
      readonly status: string;
      readonly createdAt: string;
    }[];
    meta: {
      readonly page: number;
      readonly limit: number;
      readonly total: number;
      readonly totalPages: number;
    };
  }>('/admin/transactions', {
    query: {
      q: query.q,
      status: query.status,
      method: query.method,
      buyerId: query.buyerId,
      sellerId: query.sellerId,
      page: query.page,
      limit: query.limit,
      sort: query.sort,
    },
    signal,
  });

  return {
    data: response.data,
    meta: response.meta ?? {
      page: query.page ?? 1,
      limit: query.limit ?? 20,
      total: response.data?.length ?? 0,
      totalPages: 0,
    },
  };
}
