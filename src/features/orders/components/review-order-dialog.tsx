'use client';

import { useState } from 'react';
import { LoaderCircle, Star } from 'lucide-react';
import { toast } from 'sonner';
import { FormAlert } from '@/components/shared/form-alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { applyApiErrorToForm, getRootFormError } from '@/lib/api/form-errors';
import { createFormResolver, useAppForm } from '@/lib/forms/use-app-form';
import { cn } from '@/lib/utils/cn';
import { useCreateReview } from '@/features/reviews/hooks';
import { formatOrderReference } from '../presentation';
import { reviewFormSchema, type ReviewFormInput, type ReviewFormValues } from '../validation';

interface ReviewOrderDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly orderId: string;
  readonly listingTitle: string;
  readonly sellerName: string;
}

/** Review creation dialog for delivered orders (ORD-06, ORD-09). */
export function ReviewOrderDialog({
  open,
  onOpenChange,
  orderId,
  listingTitle,
  sellerName,
}: ReviewOrderDialogProps) {
  const createReviewMutation = useCreateReview();
  const pending = createReviewMutation.isPending;
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);

  const form = useAppForm<ReviewFormInput, unknown, ReviewFormValues>({
    resolver: createFormResolver(reviewFormSchema),
    defaultValues: { rating: 5, comment: '' },
  });

  const rootError = getRootFormError(form.formState.errors as Partial<Record<string, unknown>>);
  const selectedRating = form.watch('rating') ?? 0;

  const handleOpenChange = (nextOpen: boolean) => {
    if (pending) {
      return;
    }
    if (!nextOpen) {
      form.reset({ rating: 5, comment: '' });
      setHoveredRating(null);
      createReviewMutation.reset();
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = async (values: ReviewFormValues) => {
    form.clearErrors('root.server');
    const comment = values.comment.trim();
    try {
      await createReviewMutation.mutateAsync({
        orderId,
        rating: values.rating,
        ...(comment.length > 0 ? { comment } : {}),
      });
      toast.success('Review submitted', {
        description: `Thanks for sharing feedback on ${listingTitle}.`,
      });
      form.reset({ rating: 5, comment: '' });
      setHoveredRating(null);
      onOpenChange(false);
    } catch (error) {
      applyApiErrorToForm(error, form.setError, {
        fieldMap: { rating: 'rating', comment: 'comment' },
        setRootWhenFieldsExist: true,
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={!pending}
        className="max-w-lg"
        {...(pending
          ? {
              onEscapeKeyDown: (event: KeyboardEvent) => event.preventDefault(),
              onPointerDownOutside: (event: Event) => event.preventDefault(),
              onInteractOutside: (event: Event) => event.preventDefault(),
            }
          : {})}
      >
        <DialogHeader>
          <DialogTitle>Review your order</DialogTitle>
          <DialogDescription>
            Rate {sellerName} for {listingTitle} ({formatOrderReference(orderId)}). Reviews can only
            be submitted once per delivered order.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} noValidate className="grid gap-4">
            {rootError ? <FormAlert variant="error" message={rootError} /> : null}

            <FormField
              control={form.control}
              name="rating"
              render={({ field, fieldState }) => (
                <FormItem className="grid gap-2">
                  <FormLabel>Rating</FormLabel>
                  <div
                    role="radiogroup"
                    aria-label="Star rating"
                    aria-invalid={fieldState.invalid}
                    className="inline-flex items-center gap-1"
                  >
                    {Array.from({ length: 5 }, (_, index) => {
                      const value = index + 1;
                      const displayValue = hoveredRating ?? selectedRating;
                      const filled = value <= displayValue;
                      return (
                        <button
                          key={value}
                          type="button"
                          role="radio"
                          aria-checked={selectedRating === value}
                          aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                          disabled={pending}
                          onClick={() => field.onChange(value)}
                          onBlur={field.onBlur}
                          onMouseEnter={() => setHoveredRating(value)}
                          onMouseLeave={() => setHoveredRating(null)}
                          className="rounded-full p-1.5 transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
                        >
                          <Star
                            className={cn(
                              'size-7',
                              filled ? 'fill-highlight text-highlight' : 'text-border',
                            )}
                            strokeWidth={1.8}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                    <span className="ml-2 text-sm font-semibold text-muted-foreground">
                      {selectedRating > 0 ? `${selectedRating} / 5` : 'Choose a rating'}
                    </span>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Comment (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={4}
                      maxLength={1000}
                      placeholder="How was the item, packaging and communication?"
                      disabled={pending}
                    />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">
                    Between 3 and 1000 characters if you add a comment.
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={pending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? (
                  <>
                    <LoaderCircle
                      className="animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    Submitting…
                  </>
                ) : (
                  'Submit review'
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
