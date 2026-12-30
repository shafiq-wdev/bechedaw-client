import { apiClient } from '@/lib/api/client';

export interface PaymentDto {
  readonly _id: string;
  readonly transactionId: string;
  readonly amount: number;
  readonly currency?: string;
  readonly method: string;
  readonly status: 'pending' | 'paid' | 'failed' | 'refunded';
  readonly providerRef?: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface InitiatePaymentResponse {
  readonly payment: PaymentDto;
  readonly redirectUrl?: string;
}

/** Initiate a Stripe payment for an order (server derives amount). */
export async function initiatePayment(orderId: string): Promise<InitiatePaymentResponse> {
  const response = await apiClient.post<any, unknown, { orderId: string; method: string }>(
    '/payments/initiate',
    { orderId, method: 'stripe' },
  );

  // Server responds with successEnvelope({ payment, redirectUrl }); apiClient
  // already unwraps the envelope, so `response.data` is the payload itself.
  const payload = response.data as any;
  if (payload && payload.payment) {
    return { payment: payload.payment as PaymentDto, redirectUrl: payload.redirectUrl };
  }
  // Be tolerant of a nested envelope shape just in case.
  if (payload && payload.data && payload.data.payment) {
    return {
      payment: payload.data.payment as PaymentDto,
      redirectUrl: payload.data.redirectUrl,
    };
  }
  // Fallback for alternate envelope shapes
  return payload as InitiatePaymentResponse;
}

/** Get current user's payment history. */
export async function getMyPayments(signal?: AbortSignal): Promise<PaymentDto[]> {
  const response = await apiClient.get<PaymentDto[]>('/payments/mine', { signal });
  const data = response.data as any;
  if (Array.isArray(data)) {
    return data as PaymentDto[];
  }
  if (data && Array.isArray(data.data)) {
    return data.data as PaymentDto[];
  }
  return [];
}
