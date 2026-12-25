'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UpdateMyProfileInput, UpdateSellerProfileInput, UserProfileDto } from '@/types/user';
import { getMyProfile, updateMyProfile, updateSellerProfile } from './api';

export const userKeys = {
  all: ['me'] as const,
  profile: () => [...userKeys.all, 'profile'] as const,
};

export function useMyProfile() {
  return useQuery({
    queryKey: userKeys.profile(),
    queryFn: ({ signal }) => getMyProfile(signal),
  });
}

export function useUpdateMyProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateMyProfileInput) => updateMyProfile(input),
    onSuccess: (profile: UserProfileDto) => {
      queryClient.setQueryData(userKeys.profile(), profile);
    },
  });
}

export function useUpdateSellerProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateSellerProfileInput) => updateSellerProfile(input),
    onSuccess: (profile: UserProfileDto) => {
      queryClient.setQueryData(userKeys.profile(), profile);
    },
  });
}
