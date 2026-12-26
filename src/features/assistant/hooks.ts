'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { isApiError } from '@/lib/api/errors';
import type { AssistantCategorySuggestion } from '@/types/assistant';
import type { ListingCardDto } from '@/types/listing';
import { sendAssistantMessage } from './api';
import { ASSISTANT_MESSAGE_MAX_LENGTH } from './constants';

export interface AssistantChatMessage {
  readonly id: string;
  readonly role: 'user' | 'assistant';
  readonly content: string;
  readonly listings?: readonly ListingCardDto[];
  readonly suggestedCategories?: readonly AssistantCategorySuggestion[];
  readonly followUps?: readonly string[];
}

let messageSequence = 0;

function nextMessageId(): string {
  messageSequence += 1;
  return `assistant-message-${Date.now()}-${messageSequence}`;
}

function toUserFacingError(error: unknown): string {
  if (isApiError(error)) {
    if (error.code === 'RATE_LIMITED') {
      return 'You are sending messages too quickly. Please wait a moment and try again.';
    }
    if (error.code === 'ASSISTANT_UNAVAILABLE') {
      return 'The assistant is temporarily unavailable. Please try again in a moment.';
    }
    if (error.code === 'VALIDATION_ERROR') {
      return `Please keep your message between 1 and ${ASSISTANT_MESSAGE_MAX_LENGTH} characters.`;
    }
  }
  return 'We could not reach the assistant. Check your connection and try again.';
}

/**
 * Stateless chat state for the assistant panel: messages, loading/typing
 * state, safe error messages and retry of the last failed request.
 */
export function useAssistantChat() {
  const [messages, setMessages] = useState<AssistantChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [canRetry, setCanRetry] = useState(false);

  const controllerRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef(false);
  const lastFailedMessageRef = useRef<string | null>(null);
  const requestSequenceRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestSequenceRef.current += 1;
      controllerRef.current?.abort();
    };
  }, []);

  const runRequest = useCallback(async (rawMessage: string, appendUserMessage: boolean) => {
    const message = rawMessage.trim();
    if (
      message.length === 0 ||
      message.length > ASSISTANT_MESSAGE_MAX_LENGTH ||
      inFlightRef.current
    ) {
      return;
    }

    inFlightRef.current = true;
    requestSequenceRef.current += 1;
    const requestId = requestSequenceRef.current;
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    if (appendUserMessage) {
      setMessages((current) => [
        ...current,
        { id: nextMessageId(), role: 'user', content: message },
      ]);
    }
    setIsLoading(true);
    setError(null);
    setCanRetry(false);

    try {
      const response = await sendAssistantMessage(message, { signal: controller.signal });
      if (!mountedRef.current || requestId !== requestSequenceRef.current) {
        return;
      }

      const assistantMessage: AssistantChatMessage = {
        id: nextMessageId(),
        role: 'assistant',
        content: response.reply,
        ...(response.listings.length > 0 ? { listings: response.listings } : {}),
        ...(response.suggestedCategories !== undefined && response.suggestedCategories.length > 0
          ? { suggestedCategories: response.suggestedCategories }
          : {}),
        ...(response.followUps !== undefined && response.followUps.length > 0
          ? { followUps: response.followUps }
          : {}),
      };
      setMessages((current) => [...current, assistantMessage]);
      lastFailedMessageRef.current = null;
    } catch (caught) {
      if (!mountedRef.current || requestId !== requestSequenceRef.current) {
        return;
      }
      if (controller.signal.aborted) {
        return;
      }
      lastFailedMessageRef.current = message;
      setError(toUserFacingError(caught));
      setCanRetry(true);
    } finally {
      if (requestId === requestSequenceRef.current) {
        inFlightRef.current = false;
        if (mountedRef.current) {
          setIsLoading(false);
        }
      }
    }
  }, []);

  const sendMessage = useCallback(
    (message: string) => {
      void runRequest(message, true);
    },
    [runRequest],
  );

  const retry = useCallback(() => {
    const failedMessage = lastFailedMessageRef.current;
    if (failedMessage === null) {
      return;
    }
    void runRequest(failedMessage, false);
  }, [runRequest]);

  const reset = useCallback(() => {
    requestSequenceRef.current += 1;
    controllerRef.current?.abort();
    controllerRef.current = null;
    inFlightRef.current = false;
    lastFailedMessageRef.current = null;
    setMessages([]);
    setError(null);
    setCanRetry(false);
    setIsLoading(false);
  }, []);

  return { messages, isLoading, error, canRetry, sendMessage, retry, reset };
}
