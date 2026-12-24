'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UpdateMyProfileInput, UserProfileDto } from '@/types/user';
import { getMyProfile, updateMyProfile } from './api';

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
