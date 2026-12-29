import { apiClient } from '@/lib/api/client';
import type { UserDashboardOverviewDto } from '@/types/dashboard';

/** Load the signed-in buyer dashboard stats and latest orders/reviews. */
export async function getUserDashboardOverview(
  signal?: AbortSignal,
): Promise<UserDashboardOverviewDto> {
  const response = await apiClient.get<UserDashboardOverviewDto>('/dashboard/user/overview', {
    signal,
  });
  return response.data;
}
