import { apiClient } from '@/lib/api/client';
import type { UpdateMyProfileInput, UpdateSellerProfileInput, UserProfileDto } from '@/types/user';

/** Load the authenticated user's live profile (`GET /me`). */
export async function getMyProfile(signal?: AbortSignal): Promise<UserProfileDto> {
  const response = await apiClient.get<UserProfileDto>('/me', { signal });
  return response.data;
}

/** Update the approved seller's business profile (`PATCH /seller-profile`). */
export async function updateSellerProfile(
  input: UpdateSellerProfileInput,
): Promise<UserProfileDto> {
  const response = await apiClient.patch<UserProfileDto, unknown, UpdateSellerProfileInput>(
    '/seller-profile',
    input,
  );
  return response.data;
}

/** Partially update the authenticated user's profile (`PATCH /me`). */
export async function updateMyProfile(input: UpdateMyProfileInput): Promise<UserProfileDto> {
  const response = await apiClient.patch<UserProfileDto, unknown, UpdateMyProfileInput>(
    '/me',
    input,
  );
  return response.data;
}
