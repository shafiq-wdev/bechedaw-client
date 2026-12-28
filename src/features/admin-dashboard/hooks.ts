'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { categoryKeys } from '@/features/categories/hooks';
import { listingKeys } from '@/features/listings/hooks';
import type {
  AdminListingDto,
  AdminListingSort,
  AdminSellerDetailDto,
  AdminSellerSort,
  AdminSellerStatus,
  AdminSellerSummaryDto,
  AdminUserDetailDto,
  AdminUserDetailQuery,
  AdminUserDetailResponse,
  AdminUserSort,
  BanUserInput,
  CreateCategoryInput,
  DeleteListingInput,
  FeatureListingInput,
  ListAdminListingsQuery,
  ListAdminSellersQuery,
  ListAdminUsersQuery,
  PromoteUserInput,
  RejectListingInput,
  UpdateCategoryInput,
} from '@/types/admin';
import type { CategoryDto } from '@/types/category';
import type { ListingStatus } from '@/types/listing';
import {
  approveAdminListing,
  approveAdminSeller,
  banAdminSeller,
  banAdminUser,
  createAdminCategory,
  deleteAdminCategory,
  deleteAdminListing,
  featureAdminListing,
  getAdminCategories,
  getAdminListing,
  getAdminListings,
  getAdminSellerDetail,
  getAdminSellers,
  getAdminUser,
  getAdminUsers,
  promoteAdminUser,
  rejectAdminListing,
  updateAdminCategory,
} from './api';

export interface NormalizedAdminUsersQuery {
  readonly q?: string;
  readonly sort: AdminUserSort;
  readonly page: number;
  readonly limit: number;
}

export interface NormalizedAdminUserDetailQuery {
  readonly ordersPage: number;
  readonly ordersLimit: number;
}

export interface NormalizedAdminSellersQuery {
  readonly sellerStatus?: AdminSellerStatus;
  readonly q?: string;
  readonly sort: AdminSellerSort;
  readonly page: number;
  readonly limit: number;
}

export interface NormalizedAdminSellerDetailQuery {
  readonly listingsPage: number;
  readonly salesPage: number;
}

export interface NormalizedAdminListingsQuery {
  readonly status?: ListingStatus;
  readonly categoryId?: string;
  readonly sellerId?: string;
  readonly q?: string;
  readonly sort: AdminListingSort;
  readonly page: number;
  readonly limit: number;
}

function normalizeAdminUsersQuery(query: ListAdminUsersQuery): NormalizedAdminUsersQuery {
  const q = query.q?.trim();
  return {
    ...(q !== undefined && q.length > 0 ? { q } : {}),
    sort: query.sort ?? 'newest',
    page: query.page ?? 1,
    limit: query.limit ?? 10,
  };
}

function normalizeAdminUserDetailQuery(
  query: AdminUserDetailQuery,
): NormalizedAdminUserDetailQuery {
  return {
    ordersPage: query.ordersPage ?? 1,
    ordersLimit: query.ordersLimit ?? 5,
  };
}

function normalizeAdminSellersQuery(query: ListAdminSellersQuery): NormalizedAdminSellersQuery {
  const q = query.q?.trim();
  return {
    ...(query.sellerStatus !== undefined ? { sellerStatus: query.sellerStatus } : {}),
    ...(q !== undefined && q.length > 0 ? { q } : {}),
    sort: query.sort ?? 'newest',
    page: query.page ?? 1,
    limit: query.limit ?? 10,
  };
}

function normalizeAdminSellerDetailQuery(
  query: { readonly listingsPage?: number; readonly salesPage?: number },
): NormalizedAdminSellerDetailQuery {
  return {
    listingsPage: query.listingsPage ?? 1,
    salesPage: query.salesPage ?? 1,
  };
}

function normalizeAdminListingsQuery(query: ListAdminListingsQuery): NormalizedAdminListingsQuery {
  const q = query.q?.trim();
  return {
    ...(query.status !== undefined ? { status: query.status } : {}),
    ...(query.categoryId !== undefined && query.categoryId.length > 0
      ? { categoryId: query.categoryId }
      : {}),
    ...(query.sellerId !== undefined && query.sellerId.length > 0
      ? { sellerId: query.sellerId }
      : {}),
    ...(q !== undefined && q.length > 0 ? { q } : {}),
    sort: query.sort ?? 'newest',
    page: query.page ?? 1,
    limit: query.limit ?? 10,
  };
}

export const adminUserKeys = {
  all: ['admin', 'users'] as const,
  lists: () => [...adminUserKeys.all, 'list'] as const,
  list: (query: NormalizedAdminUsersQuery) => [...adminUserKeys.lists(), query] as const,
  details: () => [...adminUserKeys.all, 'detail'] as const,
  detail: (userId: string, query: NormalizedAdminUserDetailQuery) =>
    [...adminUserKeys.details(), userId, query] as const,
};

export const adminSellerKeys = {
  all: ['admin', 'sellers'] as const,
  lists: () => [...adminSellerKeys.all, 'list'] as const,
  list: (query: NormalizedAdminSellersQuery) => [...adminSellerKeys.lists(), query] as const,
  details: () => [...adminSellerKeys.all, 'detail'] as const,
  detail: (sellerId: string, query: NormalizedAdminSellerDetailQuery) =>
    [...adminSellerKeys.details(), sellerId, query] as const,
};

export const adminListingKeys = {
  all: ['admin', 'listings'] as const,
  lists: () => [...adminListingKeys.all, 'list'] as const,
  list: (query: NormalizedAdminListingsQuery) => [...adminListingKeys.lists(), query] as const,
  details: () => [...adminListingKeys.all, 'detail'] as const,
  detail: (listingId: string) => [...adminListingKeys.details(), listingId] as const,
};

export const adminCategoryKeys = {
  all: ['admin', 'categories'] as const,
  list: () => [...adminCategoryKeys.all, 'list'] as const,
};

export function useAdminUsers(query: ListAdminUsersQuery = {}) {
  const normalized = normalizeAdminUsersQuery(query);

  return useQuery({
    queryKey: adminUserKeys.list(normalized),
    queryFn: ({ signal }) => getAdminUsers(normalized, signal),
    placeholderData: keepPreviousData,
  });
}

export function useAdminUser(
  userId: string,
  query: AdminUserDetailQuery = {},
  options: { readonly enabled?: boolean } = {},
) {
  const normalized = normalizeAdminUserDetailQuery(query);

  return useQuery({
    queryKey: adminUserKeys.detail(userId, normalized),
    queryFn: ({ signal }) => getAdminUser(userId, normalized, signal),
    enabled: (options.enabled ?? true) && userId.length > 0,
    placeholderData: keepPreviousData,
  });
}

export interface BanAdminUserVariables {
  readonly userId: string;
  readonly input: BanUserInput;
}

export function useBanAdminUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, input }: BanAdminUserVariables) => banAdminUser(userId, input),
    onSuccess: (user: AdminUserDetailDto, variables) => {
      queryClient.setQueriesData<AdminUserDetailResponse>(
        { queryKey: [...adminUserKeys.details(), variables.userId] },
        (current) => (current === undefined ? current : { ...current, user }),
      );
      void queryClient.invalidateQueries({ queryKey: adminUserKeys.lists() });
    },
  });
}

export interface PromoteAdminUserVariables {
  readonly userId: string;
  readonly input?: PromoteUserInput;
}

export function usePromoteAdminUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, input }: PromoteAdminUserVariables) => promoteAdminUser(userId, input),
    onSuccess: (_user, variables) => {
      queryClient.removeQueries({
        queryKey: [...adminUserKeys.details(), variables.userId],
      });
      void queryClient.invalidateQueries({ queryKey: adminUserKeys.all });
      void queryClient.invalidateQueries({ queryKey: adminSellerKeys.all });
    },
  });
}

export function useAdminSellers(query: ListAdminSellersQuery = {}) {
  const normalized = normalizeAdminSellersQuery(query);

  return useQuery({
    queryKey: adminSellerKeys.list(normalized),
    queryFn: ({ signal }) => getAdminSellers(normalized, signal),
    placeholderData: keepPreviousData,
  });
}

export function useAdminSellerDetail(
  sellerId: string,
  query: { readonly listingsPage?: number; readonly salesPage?: number } = {},
  options: { readonly enabled?: boolean } = {},
) {
  const normalized = normalizeAdminSellerDetailQuery(query);

  return useQuery({
    queryKey: adminSellerKeys.detail(sellerId, normalized),
    queryFn: ({ signal }) => getAdminSellerDetail(sellerId, normalized, signal),
    enabled: (options.enabled ?? true) && sellerId.length > 0,
    placeholderData: keepPreviousData,
  });
}

export function useApproveAdminSeller() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sellerId: string) => approveAdminSeller(sellerId),
    onSuccess: (seller: AdminSellerSummaryDto) => {
      queryClient.setQueriesData<AdminSellerDetailDto>(
        { queryKey: [...adminSellerKeys.details(), seller.id] },
        (current) => (current === undefined ? current : { ...current, seller }),
      );
      void queryClient.invalidateQueries({ queryKey: adminSellerKeys.lists() });
    },
  });
}

export interface BanAdminSellerVariables {
  readonly sellerId: string;
  readonly input: BanUserInput;
}

export function useBanAdminSeller() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sellerId, input }: BanAdminSellerVariables) => banAdminSeller(sellerId, input),
    onSuccess: (seller: AdminSellerSummaryDto, variables) => {
      queryClient.setQueriesData<AdminSellerDetailDto>(
        { queryKey: [...adminSellerKeys.details(), variables.sellerId] },
        (current) => (current === undefined ? current : { ...current, seller }),
      );
      void queryClient.invalidateQueries({ queryKey: adminSellerKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: listingKeys.all });
    },
  });
}

export function useAdminListings(query: ListAdminListingsQuery = {}) {
  const normalized = normalizeAdminListingsQuery(query);

  return useQuery({
    queryKey: adminListingKeys.list(normalized),
    queryFn: ({ signal }) => getAdminListings(normalized, signal),
    placeholderData: keepPreviousData,
  });
}

export function useAdminListing(
  listingId: string,
  options: { readonly enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: adminListingKeys.detail(listingId),
    queryFn: ({ signal }) => getAdminListing(listingId, signal),
    enabled: (options.enabled ?? true) && listingId.length > 0,
  });
}

function invalidateListingModeration(
  queryClient: ReturnType<typeof useQueryClient>,
  listing?: AdminListingDto,
): void {
  if (listing !== undefined) {
    queryClient.setQueryData(adminListingKeys.detail(listing.id), listing);
  }
  void queryClient.invalidateQueries({ queryKey: adminListingKeys.lists() });
  void queryClient.invalidateQueries({ queryKey: listingKeys.all });
  void queryClient.invalidateQueries({ queryKey: adminSellerKeys.all });
  void queryClient.invalidateQueries({ queryKey: adminCategoryKeys.all });
  void queryClient.invalidateQueries({ queryKey: categoryKeys.all });
}

export function useApproveAdminListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (listingId: string) => approveAdminListing(listingId),
    onSuccess: (listing: AdminListingDto) => invalidateListingModeration(queryClient, listing),
  });
}

export interface RejectAdminListingVariables {
  readonly listingId: string;
  readonly input?: RejectListingInput;
}

export function useRejectAdminListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ listingId, input }: RejectAdminListingVariables) =>
      rejectAdminListing(listingId, input),
    onSuccess: (listing: AdminListingDto) => invalidateListingModeration(queryClient, listing),
  });
}

export interface FeatureAdminListingVariables {
  readonly listingId: string;
  readonly input: FeatureListingInput;
}

export function useFeatureAdminListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ listingId, input }: FeatureAdminListingVariables) =>
      featureAdminListing(listingId, input),
    onSuccess: (listing: AdminListingDto) => invalidateListingModeration(queryClient, listing),
  });
}

export interface DeleteAdminListingVariables {
  readonly listingId: string;
  readonly input?: DeleteListingInput;
}

export function useDeleteAdminListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ listingId, input }: DeleteAdminListingVariables) =>
      deleteAdminListing(listingId, input),
    onSuccess: (_result, variables) => {
      queryClient.removeQueries({ queryKey: adminListingKeys.detail(variables.listingId) });
      invalidateListingModeration(queryClient);
    },
  });
}

export function useAdminCategories() {
  return useQuery({
    queryKey: adminCategoryKeys.list(),
    queryFn: ({ signal }) => getAdminCategories(signal),
  });
}

function invalidateCategoryQueries(queryClient: ReturnType<typeof useQueryClient>): void {
  void queryClient.invalidateQueries({ queryKey: adminCategoryKeys.all });
  void queryClient.invalidateQueries({ queryKey: categoryKeys.all });
  void queryClient.invalidateQueries({ queryKey: adminListingKeys.all });
}

export function useCreateAdminCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateCategoryInput) => createAdminCategory(input),
    onSuccess: (category: CategoryDto) => {
      queryClient.setQueryData<CategoryDto[]>(adminCategoryKeys.list(), (current) =>
        current === undefined ? current : [...current, category],
      );
      invalidateCategoryQueries(queryClient);
    },
  });
}

export interface UpdateAdminCategoryVariables {
  readonly categoryId: string;
  readonly input: UpdateCategoryInput;
}

export function useUpdateAdminCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ categoryId, input }: UpdateAdminCategoryVariables) =>
      updateAdminCategory(categoryId, input),
    onSuccess: (category: CategoryDto) => {
      queryClient.setQueryData<CategoryDto[]>(adminCategoryKeys.list(), (current) =>
        current === undefined
          ? current
          : current.map((item) => (item.id === category.id ? category : item)),
      );
      invalidateCategoryQueries(queryClient);
    },
  });
}

export function useDeleteAdminCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (categoryId: string) => deleteAdminCategory(categoryId),
    onSuccess: (_result, categoryId) => {
      queryClient.setQueryData<CategoryDto[]>(adminCategoryKeys.list(), (current) =>
        current === undefined ? current : current.filter((item) => item.id !== categoryId),
      );
      invalidateCategoryQueries(queryClient);
    },
  });
}
