export const USER_ROLES = ['admin', 'user', 'seller'] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const REGISTRATION_ROLES = ['user', 'seller'] as const;

export type RegistrationRole = (typeof REGISTRATION_ROLES)[number];

export const SELLER_STATUSES = ['pending', 'approved', 'rejected'] as const;

export type SellerStatus = (typeof SELLER_STATUSES)[number];

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && (USER_ROLES as readonly string[]).includes(value);
}

export function isRegistrationRole(value: unknown): value is RegistrationRole {
  return typeof value === 'string' && (REGISTRATION_ROLES as readonly string[]).includes(value);
}

export function isSellerStatus(value: unknown): value is SellerStatus {
  return typeof value === 'string' && (SELLER_STATUSES as readonly string[]).includes(value);
}

/** Client-facing view of the BetterAuth user returned by session/token endpoints. */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  role: UserRole;
  sellerStatus?: SellerStatus | null;
  isBanned?: boolean;
  phone?: string | null;
  address?: string | null;
  businessName?: string | null;
  businessDescription?: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

/** The seller role is only usable for seller APIs once an admin approves it. */
export function isApprovedSeller(
  user: Pick<AuthUser, 'role' | 'sellerStatus'> | null | undefined,
): boolean {
  return user?.role === 'seller' && user.sellerStatus === 'approved';
}
