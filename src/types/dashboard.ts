import type { OrderSummaryDto } from './order';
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
