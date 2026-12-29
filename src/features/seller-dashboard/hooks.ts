'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { listingKeys } from '@/features/listings/hooks';
import type {
  CreateListingInput,
  ListSellerListingsQuery,
  ListingStatus,
  SellerListingDto,
  SellerListingSort,
  UpdateSellerListingInput,
} from '@/types/listing';
import type {
  ListSellerOrdersQuery,
  OrderDetailDto,
  OrderPaymentStatus,
  OrderStatus,
} from '@/types/order';
import {
  createSellerListing,
  deleteSellerListing,
  deliverSellerOrder,
  getSellerDashboardOverview,
  getSellerListing,
  getSellerListings,
  getSellerOrder,
  getSellerOrders,
  shipSellerOrder,
  updateSellerListing,
} from './api';

export interface NormalizedSellerListingsQuery {
  readonly status?: ListingStatus;
  readonly q?: string;
  readonly sort: SellerListingSort;
  readonly page: number;
  readonly limit: number;
}

export interface NormalizedSellerOrdersQuery {
  readonly status?: OrderStatus;
  readonly paymentStatus?: OrderPaymentStatus;
  readonly q?: string;
  readonly sort: 'newest' | 'oldest';
  readonly page: number;
  readonly limit: number;
}

function normalizeSellerListingsQuery(
  query: ListSellerListingsQuery,
): NormalizedSellerListingsQuery {
  const q = query.q?.trim();
  return {
    ...(query.status !== undefined ? { status: query.status } : {}),
    ...(q !== undefined && q.length > 0 ? { q } : {}),
    sort: query.sort ?? 'newest',
    page: query.page ?? 1,
    limit: query.limit ?? 10,
  };
}

function normalizeSellerOrdersQuery(query: ListSellerOrdersQuery): NormalizedSellerOrdersQuery {
  const q = query.q?.trim();
  return {
    ...(query.status !== undefined ? { status: query.status } : {}),
    ...(query.paymentStatus !== undefined ? { paymentStatus: query.paymentStatus } : {}),
    ...(q !== undefined && q.length > 0 ? { q } : {}),
    sort: query.sort ?? 'newest',
    page: query.page ?? 1,
    limit: query.limit ?? 10,
  };
}

export const sellerDashboardKeys = {
  all: ['seller', 'dashboard'] as const,
  overview: () => [...sellerDashboardKeys.all, 'overview'] as const,
};

export function useSellerDashboardOverview() {
  return useQuery({
    queryKey: sellerDashboardKeys.overview(),
    queryFn: ({ signal }) => getSellerDashboardOverview(signal),
  });
}

export const sellerListingKeys = {
  all: ['seller', 'listings'] as const,
  lists: () => [...sellerListingKeys.all, 'list'] as const,
  list: (query: NormalizedSellerListingsQuery) => [...sellerListingKeys.lists(), query] as const,
  details: () => [...sellerListingKeys.all, 'detail'] as const,
  detail: (listingId: string) => [...sellerListingKeys.details(), listingId] as const,
};

export const sellerOrderKeys = {
  all: ['seller', 'orders'] as const,
  lists: () => [...sellerOrderKeys.all, 'list'] as const,
  list: (query: NormalizedSellerOrdersQuery) => [...sellerOrderKeys.lists(), query] as const,
  details: () => [...sellerOrderKeys.all, 'detail'] as const,
  detail: (orderId: string) => [...sellerOrderKeys.details(), orderId] as const,
};

function invalidateSellerListingQueries(queryClient: ReturnType<typeof useQueryClient>): void {
  void queryClient.invalidateQueries({ queryKey: sellerListingKeys.all });
  void queryClient.invalidateQueries({ queryKey: sellerDashboardKeys.all });
  // Public listing cards and detail pages reflect status/price changes.
  void queryClient.invalidateQueries({ queryKey: listingKeys.all });
}

export function useSellerListings(query: ListSellerListingsQuery = {}) {
  const normalized = normalizeSellerListingsQuery(query);

  return useQuery({
    queryKey: sellerListingKeys.list(normalized),
    queryFn: ({ signal }) => getSellerListings(normalized, signal),
    placeholderData: keepPreviousData,
  });
}

export function useSellerListing(listingId: string, options: { readonly enabled?: boolean } = {}) {
  return useQuery({
    queryKey: sellerListingKeys.detail(listingId),
    queryFn: ({ signal }) => getSellerListing(listingId, signal),
    enabled: (options.enabled ?? true) && listingId.length > 0,
  });
}

export function useCreateSellerListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateListingInput) => createSellerListing(input),
    onSuccess: (listing: SellerListingDto) => {
      queryClient.setQueryData(sellerListingKeys.detail(listing.id), listing);
      invalidateSellerListingQueries(queryClient);
    },
  });
}

export interface UpdateSellerListingVariables {
  readonly listingId: string;
  readonly input: UpdateSellerListingInput;
}

export function useUpdateSellerListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ listingId, input }: UpdateSellerListingVariables) =>
      updateSellerListing(listingId, input),
    onSuccess: (listing: SellerListingDto) => {
      queryClient.setQueryData(sellerListingKeys.detail(listing.id), listing);
      invalidateSellerListingQueries(queryClient);
    },
  });
}

export function useDeleteSellerListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (listingId: string) => deleteSellerListing(listingId),
    onSuccess: (_result, listingId) => {
      queryClient.removeQueries({ queryKey: sellerListingKeys.detail(listingId) });
      invalidateSellerListingQueries(queryClient);
    },
  });
}

export function useSellerOrders(query: ListSellerOrdersQuery = {}) {
  const normalized = normalizeSellerOrdersQuery(query);

  return useQuery({
    queryKey: sellerOrderKeys.list(normalized),
    queryFn: ({ signal }) => getSellerOrders(normalized, signal),
    placeholderData: keepPreviousData,
  });
}

export function useSellerOrder(orderId: string) {
  return useQuery({
    queryKey: sellerOrderKeys.detail(orderId),
    queryFn: ({ signal }) => getSellerOrder(orderId, signal),
    enabled: orderId.length > 0,
  });
}

export interface ShipSellerOrderVariables {
  readonly orderId: string;
  readonly note?: string;
}

export function useShipSellerOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId, note }: ShipSellerOrderVariables) => shipSellerOrder(orderId, note),
    onSuccess: (order: OrderDetailDto) => {
      queryClient.setQueryData(sellerOrderKeys.detail(order.id), order);
      void queryClient.invalidateQueries({ queryKey: sellerOrderKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: sellerDashboardKeys.all });
    },
  });
}

export function useDeliverSellerOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderId: string) => deliverSellerOrder(orderId),
    onSuccess: (order: OrderDetailDto) => {
      queryClient.setQueryData(sellerOrderKeys.detail(order.id), order);
      void queryClient.invalidateQueries({ queryKey: sellerOrderKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: sellerDashboardKeys.all });
    },
  });
}
