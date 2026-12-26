import { apiClient } from '@/lib/api/client';
import type { AssistantChatRequest, AssistantChatResponse } from '@/types/assistant';

/**
 * Ask Bechedaw Assistant a question. The call goes through the Express backend
 * (never directly to Gemini) and the route is public/stateless, so no Bearer
 * token is required.
 */
export async function sendAssistantMessage(
  message: string,
  options: { readonly signal?: AbortSignal } = {},
): Promise<AssistantChatResponse> {
  const body: AssistantChatRequest = { message };
  const response = await apiClient.post<AssistantChatResponse, unknown, AssistantChatRequest>(
    '/assistant/chat',
    body,
    { auth: false, ...(options.signal !== undefined ? { signal: options.signal } : {}) },
  );
  return response.data;
}
