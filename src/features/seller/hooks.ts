'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { SellerApplicationDto, SubmitSellerApplicationInput } from '@/types/user';
import { getMySellerApplication, submitSellerApplication } from './api';

export const sellerKeys = {
  all: ['seller-applications'] as const,
  myApplication: () => [...sellerKeys.all, 'me'] as const,
};

export function useMySellerApplication() {
  return useQuery({
    queryKey: sellerKeys.myApplication(),
    queryFn: ({ signal }) => getMySellerApplication(signal),
  });
}

export function useSubmitSellerApplication() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SubmitSellerApplicationInput) => submitSellerApplication(input),
    onSuccess: (application: SellerApplicationDto) => {
      queryClient.setQueryData(sellerKeys.myApplication(), application);
    },
  });
}
