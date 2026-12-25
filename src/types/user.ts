import type { SellerRatingSummaryDto } from './listing';

export type SellerApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface UserProfileDto {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly profileImage: string | null;
  readonly phone: string | null;
  readonly address: string | null;
  readonly role: 'admin' | 'user' | 'seller';
  readonly sellerStatus: 'pending' | 'approved' | 'rejected' | null;
  readonly businessName: string | null;
  readonly businessDescription: string | null;
  readonly isBanned: boolean;
  readonly wishlistCount: number;
  readonly sellerRating: SellerRatingSummaryDto;
  readonly createdAt: string;
}

export interface UpdateMyProfileInput {
  readonly name?: string;
  readonly profileImage?: string | null;
  readonly phone?: string | null;
  readonly address?: string | null;
}

export interface UpdateSellerProfileInput {
  readonly businessName?: string | null;
  readonly businessDescription?: string | null;
  readonly phone?: string | null;
  readonly profileImage?: string | null;
  readonly address?: string | null;
}

export interface SellerApplicationApplicantDto {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly profileImage: string | null;
}

export interface SellerApplicationDto {
  readonly id: string;
  readonly userId: string;
  readonly applicant: SellerApplicationApplicantDto;
  readonly businessName: string;
  readonly businessDescription: string;
  readonly hasDocument: boolean;
  readonly status: SellerApplicationStatus;
  readonly reviewedBy: string | null;
  readonly reviewedAt: string | null;
  readonly rejectionReason: string | null;
  readonly createdAt: string;
}

export interface SubmitSellerApplicationInput {
  readonly businessName: string;
  readonly businessDescription: string;
  readonly nidOrDocument: string;
}
