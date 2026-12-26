import type { ListingCardDto } from './listing';

export interface AssistantCategorySuggestion {
  readonly id: string;
  readonly name: string;
}

/** Response returned by `POST /api/v1/assistant/chat` (api-contract §4.11). */
export interface AssistantChatResponse {
  readonly reply: string;
  readonly listings: readonly ListingCardDto[];
  readonly suggestedCategories?: readonly AssistantCategorySuggestion[];
  readonly followUps?: readonly string[];
}

export interface AssistantChatRequest {
  readonly message: string;
}
