'use client';

import { useQuery } from '@tanstack/react-query';
import { getUserDashboardOverview } from './api';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  userOverview: () => [...dashboardKeys.all, 'user', 'overview'] as const,
};

export function useUserDashboardOverview() {
  return useQuery({
    queryKey: dashboardKeys.userOverview(),
    queryFn: ({ signal }) => getUserDashboardOverview(signal),
  });
}
