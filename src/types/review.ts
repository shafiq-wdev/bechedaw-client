import type { PaginationMeta } from './common';
import type { OrderPaymentStatus, OrderStatus } from './order';

export interface ReviewReviewerSummaryDto {
  readonly id: string;
  readonly name: string;
  readonly profileImage: string | null;
}

export interface ReviewSellerSummaryDto {
  readonly id: string;
  readonly businessName: string | null;
}

export interface ReviewListingSummaryDto {
  readonly id: string;
  readonly title: string;
  readonly image: string | null;
}

export interface ReviewOrderSummaryDto {
  readonly id: string;
  readonly status: OrderStatus;
  readonly paymentStatus: OrderPaymentStatus;
  readonly amount: number;
  readonly currency: string;
  readonly createdAt: string;
  readonly deliveredAt: string | null;
}

/** Public review returned by `GET /listings/:id/reviews` and `POST /reviews`. */
export interface ReviewDto {
  readonly id: string;
  readonly orderId: string;
  readonly rating: number;
  readonly comment: string | null;
  readonly createdAt: string;
  readonly reviewer: ReviewReviewerSummaryDto;
  readonly seller: ReviewSellerSummaryDto;
  readonly listing: ReviewListingSummaryDto;
}

/** Buyer review returned by `GET /reviews/mine`. */
export interface MyReviewDto extends ReviewDto {
  readonly order: ReviewOrderSummaryDto | null;
}

export interface ReviewRatingSummaryDto {
  readonly average: number;
  readonly count: number;
}

export interface ReviewPaginationMeta extends PaginationMeta {
  readonly summary: ReviewRatingSummaryDto;
}

export interface ListingReviewsResult {
  readonly data: readonly ReviewDto[];
  readonly meta: ReviewPaginationMeta;
}

export interface CreateReviewInput {
  readonly orderId: string;
  readonly rating: number;
  readonly comment?: string;
}
