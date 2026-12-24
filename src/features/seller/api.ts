import { apiClient } from '@/lib/api/client';
import type { SellerApplicationDto, SubmitSellerApplicationInput } from '@/types/user';

/** Load the latest seller application for the signed-in buyer, if any. */
export async function getMySellerApplication(
  signal?: AbortSignal,
): Promise<SellerApplicationDto | null> {
  const response = await apiClient.get<SellerApplicationDto | null>('/seller-applications/me', {
    signal,
  });
  return response.data;
}

/** Submit a new seller application (buyer accounts only). */
export async function submitSellerApplication(
  input: SubmitSellerApplicationInput,
): Promise<SellerApplicationDto> {
  const response = await apiClient.post<
    SellerApplicationDto,
    unknown,
    SubmitSellerApplicationInput
  >('/seller-applications', input);
  return response.data;
}
