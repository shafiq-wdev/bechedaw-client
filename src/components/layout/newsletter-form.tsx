'use client';

import { ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { createFormResolver, useAppForm } from '@/lib/forms/use-app-form';
import {
  newsletterSchema,
  type NewsletterInput,
  type NewsletterValues,
} from '@/lib/validations/newsletter';

/**
 * Footer newsletter form (NAV-12). This is intentionally UI-only: it validates
 * with the shared form pattern, then clearly tells the visitor nothing was sent.
 */
export function NewsletterForm() {
  const form = useAppForm<NewsletterInput, unknown, NewsletterValues>({
    resolver: createFormResolver(newsletterSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = () => {
    form.reset();
    toast('Newsletter signup is not live yet', {
      description: 'This form is a preview — no email address was sent or stored.',
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-2.5">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem className="gap-2">
              <FormLabel className="sr-only">Email address</FormLabel>
              <div className="flex flex-col gap-2 sm:flex-row">
                <FormControl>
                  <Input
                    {...field}
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="you@example.com"
                    className="h-11 border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground placeholder:text-primary-foreground/65 focus-visible:border-highlight focus-visible:ring-highlight/35"
                  />
                </FormControl>
                <Button type="submit" variant="accent" className="shrink-0">
                  Subscribe
                  <ArrowRight aria-hidden="true" />
                </Button>
              </div>
              <FormMessage className="text-highlight" />
            </FormItem>
          )}
        />
        <p className="text-xs leading-relaxed text-primary-foreground/55">
          Preview only — newsletter delivery is not connected yet.
        </p>
      </form>
    </Form>
  );
}
