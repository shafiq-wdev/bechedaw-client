import type { PaginationMeta } from './common';
import type { ListingStatus, SellerListingDto } from './listing';
import type { OrderPaymentStatus, OrderStatus, OrderSummaryDto } from './order';
import type { SellerApplicationStatus } from './user';

export type AdminUserSort = 'newest' | 'oldest' | 'name';
export type AdminSellerSort = AdminUserSort;
export type AdminListingSort = 'newest' | 'oldest' | 'price_asc' | 'price_desc' | 'views';
export type AdminSellerStatus = SellerApplicationStatus;

export interface AdminUserSummaryDto {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly profileImage: string | null;
  readonly phone: string | null;
  readonly isBanned: boolean;
  readonly createdAt: string;
  readonly ordersCount: number;
}

export interface AdminUserDetailDto extends AdminUserSummaryDto {
  readonly address: string | null;
  readonly role: 'admin' | 'user' | 'seller';
  readonly sellerStatus: AdminSellerStatus | null;
  readonly businessName: string | null;
  readonly businessDescription: string | null;
  readonly wishlistCount: number;
  readonly bannedAt: string | null;
  readonly banReason: string | null;
  readonly updatedAt: string;
}

export interface AdminUserDetailResponse {
  readonly user: AdminUserDetailDto;
  readonly orders: readonly OrderSummaryDto[];
  readonly ordersMeta: PaginationMeta;
}

export interface AdminSellerSummaryDto {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly profileImage: string | null;
  readonly businessName: string | null;
  readonly phone: string | null;
  readonly sellerStatus: AdminSellerStatus | null;
  readonly isBanned: boolean;
  readonly listingsCount: number;
  /** Total value of paid sales for this seller. */
  readonly totalSales: number;
  readonly createdAt: string;
}

/** Seller-owned listing shape returned inside the admin seller detail payload. */
export interface AdminSellerListingDto {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly shortDescription: string;
  readonly images: readonly string[];
  readonly coverImage: string | null;
  readonly price: number;
  readonly currency: string;
  readonly condition: SellerListingDto['condition'];
  readonly location: string;
  readonly categoryId: string;
  readonly status: ListingStatus;
  readonly isFeatured: boolean;
  readonly views: number;
  readonly rejectionReason: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface AdminOrderBuyerSummaryDto {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly profileImage: string | null;
}

export interface AdminOrderSummaryDto {
  readonly id: string;
  readonly buyer: AdminOrderBuyerSummaryDto;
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
  readonly status: OrderStatus;
  readonly paymentStatus: OrderPaymentStatus;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface AdminSellerStatsDto {
  readonly listingsCount: number;
  readonly totalSales: number;
  readonly salesCount: number;
}

export interface AdminSellerDetailDto {
  readonly seller: AdminSellerSummaryDto;
  readonly listings: readonly AdminSellerListingDto[];
  readonly listingsMeta: PaginationMeta;
  readonly sales: readonly AdminOrderSummaryDto[];
  readonly salesMeta: PaginationMeta;
  readonly stats: AdminSellerStatsDto;
}

export interface AdminListingSellerSummaryDto {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly sellerRating: {
    readonly average: number;
    readonly count: number;
  };
  readonly businessName: string | null;
  readonly profileImage: string | null;
}

export interface AdminListingModerationDto {
  readonly reviewedBy: string | null;
  readonly reviewedAt: string | null;
  readonly rejectionReason: string | null;
}

export interface AdminListingDto extends SellerListingDto {
  readonly sellerId: string;
  readonly seller: AdminListingSellerSummaryDto;
  readonly moderation: AdminListingModerationDto;
  readonly deletedAt: string | null;
  readonly deletedBy: string | null;
}

export interface ListAdminUsersQuery {
  readonly q?: string;
  readonly page?: number;
  readonly limit?: number;
  readonly sort?: AdminUserSort;
}

export interface AdminUserDetailQuery {
  readonly ordersPage?: number;
  readonly ordersLimit?: number;
}

export interface BanUserInput {
  readonly banned: boolean;
  readonly reason?: string;
}

export interface PromoteUserInput {
  readonly note?: string;
}

export interface ListAdminSellersQuery {
  readonly sellerStatus?: AdminSellerStatus;
  readonly q?: string;
  readonly page?: number;
  readonly limit?: number;
  readonly sort?: AdminSellerSort;
}

export interface AdminSellerDetailQuery {
  readonly listingsPage?: number;
  readonly salesPage?: number;
}

export interface ListAdminListingsQuery {
  readonly status?: ListingStatus;
  readonly categoryId?: string;
  readonly sellerId?: string;
  readonly q?: string;
  readonly sort?: AdminListingSort;
  readonly page?: number;
  readonly limit?: number;
}

export interface RejectListingInput {
  readonly reason?: string;
}

export interface FeatureListingInput {
  readonly isFeatured: boolean;
}

export interface DeleteListingInput {
  readonly reason?: string;
}

export interface CreateCategoryInput {
  readonly name: string;
  readonly description?: string;
  readonly image?: string;
  readonly isActive?: boolean;
}

export interface UpdateCategoryInput {
  readonly name?: string;
  readonly description?: string | null;
  readonly image?: string | null;
  readonly isActive?: boolean;
}
