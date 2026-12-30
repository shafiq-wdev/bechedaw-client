'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { getMyPayments, initiatePayment } from './api';

export const paymentKeys = {
  all: ['payments'] as const,
  mine: () => [...paymentKeys.all, 'mine'] as const,
};

export function useMyPayments() {
  return useQuery({
    queryKey: paymentKeys.mine(),
    queryFn: ({ signal }) => getMyPayments(signal),
  });
}

export function useInitiatePayment() {
  return useMutation({
    mutationFn: (orderId: string) => initiatePayment(orderId),
  });
}
