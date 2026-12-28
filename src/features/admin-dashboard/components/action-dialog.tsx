'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { CircleAlert, LoaderCircle, TriangleAlert, type LucideIcon } from 'lucide-react';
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { getApiErrorMessage } from '@/lib/api/form-errors';
import { createFormResolver, useAppForm } from '@/lib/forms/use-app-form';
import { cn } from '@/lib/utils/cn';
import { buildActionReasonSchema } from '../validation';

interface ActionReasonConfig {
  readonly label: string;
  readonly placeholder?: string;
  readonly helpText?: string;
  readonly required?: boolean;
  readonly maxLength?: number;
}

interface ActionDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title: string;
  readonly description: ReactNode;
  readonly confirmLabel: string;
  readonly pendingLabel?: string;
  readonly cancelLabel?: string;
  readonly variant?: 'default' | 'destructive';
  readonly icon?: LucideIcon;
  readonly reason?: ActionReasonConfig;
  /** Performs the action; reject to display the error inside the dialog. */
  readonly onConfirm: (reason: string) => Promise<void>;
  readonly errorFallback?: string;
}

interface ActionReasonFormValues {
  reason: string;
}

/**
 * Reusable confirmation/action dialog supporting an optional reason field,
 * inline pending/error states and default or destructive styling.
 */
export function ActionDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  pendingLabel = 'Working…',
  cancelLabel = 'Cancel',
  variant = 'default',
  icon,
  reason,
  onConfirm,
  errorFallback = 'We could not complete that action right now. Please try again.',
}: ActionDialogProps) {
  const [pending, setPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const reasonRequired = reason?.required;
  const reasonMaxLength = reason?.maxLength;

  const validationSchema = useMemo(
    () =>
      buildActionReasonSchema({
        ...(reasonRequired !== undefined ? { required: reasonRequired } : {}),
        ...(reasonMaxLength !== undefined ? { maxLength: reasonMaxLength } : {}),
      }),
    [reasonRequired, reasonMaxLength],
  );

  const form = useAppForm<ActionReasonFormValues, unknown, ActionReasonFormValues>({
    resolver: createFormResolver(validationSchema),
    defaultValues: { reason: '' },
  });

  const Icon = icon ?? (variant === 'destructive' ? TriangleAlert : CircleAlert);
  const destructive = variant === 'destructive';

  const handleOpenChange = (nextOpen: boolean) => {
    if (pending) {
      return;
    }
    if (!nextOpen) {
      setErrorMessage(null);
      form.reset({ reason: '' });
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = async (values: ActionReasonFormValues) => {
    setErrorMessage(null);
    setPending(true);
    try {
      await onConfirm(values.reason.trim());
      form.reset({ reason: '' });
      onOpenChange(false);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, errorFallback));
    } finally {
      setPending(false);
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
          <span
            className={cn(
              'flex size-11 items-center justify-center rounded-full',
              destructive ? 'bg-destructive/10 text-destructive' : 'bg-secondary text-primary',
            )}
          >
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} noValidate className="grid gap-4">
            {errorMessage ? <FormAlert variant="error" message={errorMessage} /> : null}

            {reason ? (
              <FormField
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {reason.label}
                      {reason.required === true ? null : ' (optional)'}
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        rows={3}
                        maxLength={reason.maxLength ?? 500}
                        placeholder={reason.placeholder}
                        disabled={pending}
                      />
                    </FormControl>
                    {reason.helpText ? (
                      <FormDescription>{reason.helpText}</FormDescription>
                    ) : null}
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={pending}
              >
                {cancelLabel}
              </Button>
              <Button type="submit" variant={destructive ? 'destructive' : 'default'} disabled={pending}>
                {pending ? (
                  <>
                    <LoaderCircle
                      className="animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    {pendingLabel}
                  </>
                ) : (
                  confirmLabel
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
