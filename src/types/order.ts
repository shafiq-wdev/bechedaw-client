import type { PaginationMeta } from './common';

export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_PAYMENT_STATUSES = ['unpaid', 'paid', 'failed', 'refunded'] as const;

export type OrderPaymentStatus = (typeof ORDER_PAYMENT_STATUSES)[number];

export const PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded'] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface ShippingAddress {
  readonly fullName: string;
  readonly phone: string;
  readonly line1: string;
  readonly city: string;
  readonly area?: string;
  readonly postalCode?: string;
  readonly notes?: string;
}

export interface OrderListingSummaryDto {
  readonly id: string;
  readonly title: string;
  readonly image: string | null;
}

export interface OrderSellerSummaryDto {
  readonly id: string;
  readonly businessName: string | null;
  readonly profileImage: string | null;
}

export interface OrderBuyerSummaryDto {
  readonly id: string;
  readonly name: string;
  readonly profileImage: string | null;
  readonly phone: string | null;
}

export interface OrderSummaryDto {
  readonly id: string;
  readonly listing: OrderListingSummaryDto;
  readonly seller: OrderSellerSummaryDto;
  readonly amount: number;
  readonly currency: string;
  readonly status: OrderStatus;
  readonly paymentStatus: OrderPaymentStatus;
  readonly canDeliver: boolean;
  readonly canReview: boolean;
  readonly hasReview: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

/** Seller-facing order summary returned by `GET /seller/orders`. */
export interface SellerOrderSummaryDto {
  readonly id: string;
  readonly listing: OrderListingSummaryDto;
  readonly buyer: OrderBuyerSummaryDto;
  readonly amount: number;
  readonly currency: string;
  readonly status: OrderStatus;
  readonly paymentStatus: OrderPaymentStatus;
  readonly canShip: boolean;
  readonly canDeliver: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface ListSellerOrdersQuery {
  readonly status?: OrderStatus;
  readonly paymentStatus?: OrderPaymentStatus;
  readonly q?: string;
  readonly sort?: 'newest' | 'oldest';
  readonly page?: number;
  readonly limit?: number;
}

export interface ShipOrderInput {
  readonly note?: string;
}

export interface OrderTimelineDto {
  readonly createdAt: string;
  readonly confirmedAt: string | null;
  readonly shippedAt: string | null;
  readonly deliveredAt: string | null;
  readonly cancelledAt: string | null;
  readonly refundedAt: string | null;
}

export interface OrderListingSnapshotDto {
  readonly title: string;
  readonly image: string;
  readonly price: number;
  readonly condition: 'new' | 'like-new' | 'used' | 'refurbished';
  readonly categoryId: string;
  readonly categoryName: string | null;
}

export interface OrderPaymentSummaryDto {
  readonly id: string;
  readonly transactionId: string;
  readonly amount: number;
  readonly currency: string;
  readonly method: string;
  readonly status: PaymentStatus;
  readonly paidAt: string | null;
  readonly refundedAt: string | null;
  readonly createdAt: string;
}

export interface OrderReviewSummaryDto {
  readonly id: string;
  readonly rating: number;
  readonly comment: string | null;
  readonly createdAt: string;
}

export interface OrderDetailDto extends OrderSummaryDto {
  readonly buyer: OrderBuyerSummaryDto;
  readonly listingSnapshot: OrderListingSnapshotDto | null;
  readonly shippingAddress: ShippingAddress;
  readonly timeline: OrderTimelineDto;
  readonly payment: OrderPaymentSummaryDto | null;
  readonly review: OrderReviewSummaryDto | null;
  readonly cancellationReason: string | null;
  readonly refundReason: string | null;
  readonly canPay: boolean;
  readonly canCancel: boolean;
  readonly canShip: boolean;
}

export interface CreateOrderInput {
  readonly listingId: string;
  readonly shippingAddress: ShippingAddress;
}

export interface ListOrdersQuery {
  readonly status?: OrderStatus;
  readonly paymentStatus?: OrderPaymentStatus;
  readonly sort?: 'newest' | 'oldest';
  readonly page?: number;
  readonly limit?: number;
}

export type OrderPaginationMeta = PaginationMeta;
