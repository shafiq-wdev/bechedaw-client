'use client';

import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { CircleAlert, LoaderCircle, RotateCcw, Send, Sparkles } from 'lucide-react';
import { ProductCard } from '@/components/listings/product-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toProductCardData } from '@/features/listings/mappers';
import { cn } from '@/lib/utils/cn';
import { ASSISTANT_DISCLAIMER, ASSISTANT_MESSAGE_MAX_LENGTH, ASSISTANT_STARTER_PROMPTS } from '../constants';
import { useAssistantChat, type AssistantChatMessage } from '../hooks';

interface AssistantChatProps {
  readonly variant?: 'page' | 'panel';
  readonly className?: string;
}

function AssistantMessageContent({
  message,
  disabled,
  onSend,
}: {
  readonly message: AssistantChatMessage;
  readonly disabled: boolean;
  readonly onSend: (message: string) => void;
}) {
  const cards = (message.listings ?? []).map(toProductCardData);
  const categories = message.suggestedCategories ?? [];
  const followUps = message.followUps ?? [];

  return (
    <li className="flex gap-2.5">
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-primary"
      >
        <Sparkles className="size-4" />
      </span>
      <div className="grid min-w-0 flex-1 gap-3">
        <div className="rounded-2xl rounded-tl-md border border-border/80 bg-background/70 px-4 py-3 text-sm leading-relaxed text-foreground shadow-soft">
          <span className="sr-only">Bechedaw Assistant: </span>
          <p className="break-words whitespace-pre-line">{message.content}</p>
        </div>

        {cards.length > 0 ? (
          <div className="grid gap-2">
            <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Matching listings
            </p>
            <ul
              aria-label="Listings recommended by Bechedaw Assistant"
              className="grid gap-3 sm:grid-cols-2"
            >
              {cards.map((listing) => (
                <li key={listing.id} className="min-w-0">
                  <ProductCard listing={listing} />
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {categories.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-muted-foreground">Browse category:</span>
            {categories.map((category) => (
              <Button
                key={category.id}
                asChild
                variant="outline"
                size="sm"
                className="h-8 px-3 text-xs"
              >
                <Link href={`/listings?category=${encodeURIComponent(category.id)}`}>
                  {category.name}
                </Link>
              </Button>
            ))}
          </div>
        ) : null}

        {followUps.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {followUps.map((followUp) => (
              <button
                key={followUp}
                type="button"
                disabled={disabled}
                onClick={() => onSend(followUp)}
                className="rounded-full border border-border bg-card px-3 py-1.5 text-left text-xs font-medium text-foreground/85 transition-colors hover:border-primary/35 hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
              >
                {followUp}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </li>
  );
}

/**
 * Bechedaw Assistant chat surface (stateless, grounded in real listings).
 * Used both as a full page and inside the floating dialog launcher.
 */
export function AssistantChat({ variant = 'page', className }: AssistantChatProps) {
  const { messages, isLoading, error, canRetry, sendMessage, retry, reset } = useAssistantChat();
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputId = useId();
  const hintId = useId();
  const counterId = useId();

  const trimmedInput = input.trim();
  const canSubmit = trimmedInput.length > 0 && !isLoading;

  useEffect(() => {
    const node = scrollRef.current;
    if (node === null) {
      return;
    }
    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    node.scrollTo({ top: node.scrollHeight, behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [messages, isLoading, error]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }
    sendMessage(trimmedInput);
    setInput('');
  };

  const handleSuggestion = (prompt: string) => {
    if (isLoading) {
      return;
    }
    sendMessage(prompt);
  };

  const showEmptyState = messages.length === 0 && !isLoading && error === null;

  return (
    <section
      data-slot="assistant-chat"
      aria-label="Bechedaw Assistant chat"
      className={cn(
        'flex min-h-0 flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-soft',
        variant === 'page' ? 'h-[min(78dvh,760px)]' : 'h-[min(80dvh,700px)]',
        className,
      )}
    >
      <header
        className={cn(
          'flex items-center gap-3 border-b border-border/80 bg-secondary/50 px-4 py-3.5 sm:px-5',
          variant === 'panel' && 'pr-12',
        )}
      >
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-soft"
        >
          <Sparkles className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-xl leading-tight tracking-[-0.01em]">
            Bechedaw Assistant
          </h2>
          <p className="truncate text-xs text-muted-foreground">
            Grounded in real, approved marketplace listings
          </p>
        </div>
        {messages.length > 0 || error !== null ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 shrink-0 px-2.5 text-xs"
            onClick={() => {
              reset();
              setInput('');
            }}
          >
            <RotateCcw aria-hidden="true" />
            New chat
          </Button>
        ) : null}
      </header>

      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
        aria-busy={isLoading}
        aria-label="Conversation with Bechedaw Assistant"
        tabIndex={0}
        className="flex-1 overflow-y-auto px-4 py-4 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40 sm:px-5"
      >
        {showEmptyState ? (
          <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center gap-4 py-6 text-center">
            <span
              aria-hidden="true"
              className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary"
            >
              <Sparkles className="size-6" />
            </span>
            <div className="grid gap-1.5">
              <p className="font-display text-2xl leading-tight tracking-[-0.015em]">
                Find something real, from real sellers.
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Ask about products, budgets, conditions or how buying works. I only recommend
                listings that are live on Bechedaw right now.
              </p>
            </div>
            <ul aria-label="Suggested questions" className="grid w-full gap-2 sm:grid-cols-2">
              {ASSISTANT_STARTER_PROMPTS.map((prompt) => (
                <li key={prompt}>
                  <button
                    type="button"
                    onClick={() => handleSuggestion(prompt)}
                    className="h-full w-full rounded-xl border border-border bg-background/70 px-3.5 py-3 text-left text-sm leading-snug font-medium text-foreground transition-colors hover:border-primary/35 hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {prompt}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ol className="grid gap-4">
            {messages.map((message) =>
              message.role === 'user' ? (
                <li key={message.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground shadow-soft">
                    <span className="sr-only">You: </span>
                    <p className="break-words whitespace-pre-line">{message.content}</p>
                  </div>
                </li>
              ) : (
                <AssistantMessageContent
                  key={message.id}
                  message={message}
                  disabled={isLoading}
                  onSend={handleSuggestion}
                />
              ),
            )}
          </ol>
        )}

        {isLoading ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-4 flex items-center gap-2.5 text-sm text-muted-foreground"
          >
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-primary"
            >
              <Sparkles className="size-4" />
            </span>
            <span className="inline-flex items-center gap-2 rounded-2xl rounded-tl-md border border-border/80 bg-background/70 px-4 py-2.5 shadow-soft">
              <LoaderCircle
                className="size-4 animate-spin text-primary motion-reduce:animate-none"
                aria-hidden="true"
              />
              Searching real listings and writing a reply…
            </span>
          </div>
        ) : null}

        {error !== null ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-3 rounded-xl border border-destructive/25 bg-destructive/8 px-3.5 py-3 text-sm text-foreground"
          >
            <CircleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
            <div className="grid gap-2">
              <p className="leading-relaxed text-foreground/85">{error}</p>
              {canRetry ? (
                <div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 text-xs"
                    onClick={retry}
                    disabled={isLoading}
                  >
                    <RotateCcw aria-hidden="true" />
                    Try again
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      <form
        onSubmit={handleSubmit}
        className="border-t border-border/80 bg-background/60 p-3 sm:p-4"
      >
        <label htmlFor={inputId} className="sr-only">
          Message Bechedaw Assistant
        </label>
        <div className="flex items-center gap-2">
          <Input
            id={inputId}
            type="text"
            name="message"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask about real listings, prices or conditions…"
            maxLength={ASSISTANT_MESSAGE_MAX_LENGTH}
            autoComplete="off"
            enterKeyHint="send"
            aria-describedby={input.length > 900 ? `${hintId} ${counterId}` : hintId}
            className="h-11 flex-1 rounded-full px-4"
          />
          <Button
            type="submit"
            size="icon"
            className="shrink-0"
            disabled={!canSubmit}
            aria-label={isLoading ? 'Waiting for assistant reply' : 'Send message'}
          >
            {isLoading ? (
              <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
            ) : (
              <Send aria-hidden="true" />
            )}
          </Button>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1">
          <p id={hintId} className="text-[11px] leading-snug text-muted-foreground">
            {ASSISTANT_DISCLAIMER}
          </p>
          {input.length > 900 ? (
            <p id={counterId} className="text-[11px] text-muted-foreground tabular-nums">
              {input.length}/{ASSISTANT_MESSAGE_MAX_LENGTH}
            </p>
          ) : null}
        </div>
      </form>
    </section>
  );
}
