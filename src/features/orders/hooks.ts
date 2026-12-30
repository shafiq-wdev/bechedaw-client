'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dashboardKeys } from '@/features/dashboard/hooks';
import { listingKeys } from '@/features/listings/hooks';
import type {
  CreateOrderInput,
  OrderDetailDto,
  OrderPaymentStatus,
  OrderStatus,
} from '@/types/order';
import { cancelOrder, createOrder, deliverOrder, getBuyerOrder, getBuyerOrders } from './api';

export interface BuyerOrdersQueryInput {
  readonly status?: OrderStatus;
  readonly paymentStatus?: OrderPaymentStatus;
  readonly sort?: 'newest' | 'oldest';
  readonly page?: number;
  readonly limit?: number;
}

function normalizeOrdersQuery(query: BuyerOrdersQueryInput): NormalizedBuyerOrdersQuery {
  return {
    ...(query.status !== undefined ? { status: query.status } : {}),
    ...(query.paymentStatus !== undefined ? { paymentStatus: query.paymentStatus } : {}),
    sort: query.sort ?? 'newest',
    page: query.page ?? 1,
    limit: query.limit ?? 10,
  };
}

export interface NormalizedBuyerOrdersQuery {
  readonly status?: OrderStatus;
  readonly paymentStatus?: OrderPaymentStatus;
  readonly sort: 'newest' | 'oldest';
  readonly page: number;
  readonly limit: number;
}

export const orderKeys = {
  all: ['orders'] as const,
  lists: () => [...orderKeys.all, 'list'] as const,
  list: (query: NormalizedBuyerOrdersQuery) => [...orderKeys.lists(), query] as const,
  details: () => [...orderKeys.all, 'detail'] as const,
  detail: (orderId: string) => [...orderKeys.details(), orderId] as const,
};

export function useBuyerOrders(query: BuyerOrdersQueryInput = {}) {
  const normalized = normalizeOrdersQuery(query);

  return useQuery({
    queryKey: orderKeys.list(normalized),
    queryFn: ({ signal }) => getBuyerOrders(normalized, signal),
    placeholderData: keepPreviousData,
  });
}

export function useBuyerOrder(orderId: string) {
  return useQuery({
    queryKey: orderKeys.detail(orderId),
    queryFn: ({ signal }) => getBuyerOrder(orderId, signal),
    enabled: orderId.length > 0,
  });
}

import { toast } from 'sonner';

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateOrderInput) => createOrder(input),
    onSuccess: (order) => {
      queryClient.setQueryData(orderKeys.detail(order.id), order);
      void queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.userOverview() });
      // The listing is now reserved, so public listing queries may be stale.
      void queryClient.invalidateQueries({ queryKey: listingKeys.all });
      toast.success('Order created', {
        description: 'Your order has been placed successfully. Complete payment to confirm.',
      });
    },
  });
}

export interface CancelOrderVariables {
  readonly orderId: string;
  readonly reason?: string;
}

export function useCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId, reason }: CancelOrderVariables) => cancelOrder(orderId, reason),
    onSuccess: (order) => {
      queryClient.setQueryData(orderKeys.detail(order.id), order);
      void queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.userOverview() });
      void queryClient.invalidateQueries({ queryKey: listingKeys.all });
    },
  });
}

export function useDeliverOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderId: string) => deliverOrder(orderId),
    onSuccess: (order: OrderDetailDto) => {
      queryClient.setQueryData(orderKeys.detail(order.id), order);
      void queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: dashboardKeys.userOverview() });
    },
  });
}
