import type { OrderSummaryDto, SellerOrderSummaryDto } from './order';
import type { MyReviewDto } from './review';

export interface UserDashboardStatsDto {
  readonly totalOrders: number;
  readonly totalAmountSpent: number;
  readonly wishlistCount: number;
}

export interface UserDashboardOverviewDto {
  readonly stats: UserDashboardStatsDto;
  readonly recentOrders: readonly OrderSummaryDto[];
  readonly recentReviews: readonly MyReviewDto[];
}

export interface SellerDashboardListingsDto {
  readonly active: number;
  readonly pending: number;
  readonly sold: number;
  readonly other?: number;
}

export interface SellerDashboardMonthlySalesDto {
  readonly month: string;
  readonly revenue: number;
  readonly orders: number;
}

export interface SellerDashboardOverviewDto {
  readonly listings: SellerDashboardListingsDto;
  readonly ordersReceived: number;
  readonly salesRevenue: number;
  readonly pendingShipments: number;
  readonly recentOrders: readonly SellerOrderSummaryDto[];
  readonly monthlySales: readonly SellerDashboardMonthlySalesDto[];
}
