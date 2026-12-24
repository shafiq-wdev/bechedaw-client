'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import {
  BadgeCheck,
  Clock3,
  History,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  Store,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { ErrorState } from '@/components/shared/error-state';
import { FormAlert } from '@/components/shared/form-alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { DashboardPageHeader } from '@/features/dashboard/components/dashboard-page-header';
import { useMySellerApplication, useSubmitSellerApplication } from '@/features/seller/hooks';
import {
  sellerApplicationFormSchema,
  type SellerApplicationFormInput,
  type SellerApplicationFormValues,
} from '@/features/seller/validation';
import { isApiError } from '@/lib/api/client';
import { applyApiErrorToForm, getRootFormError } from '@/lib/api/form-errors';
import { createFormResolver, useAppForm } from '@/lib/forms/use-app-form';
import { formatDate, formatDateTime } from '@/lib/utils/format';
import type { SellerApplicationDto, SellerApplicationStatus } from '@/types/user';

const EMPTY_FORM: SellerApplicationFormInput = {
  businessName: '',
  businessDescription: '',
  nidOrDocument: '',
};

const STATUS_META: Record<
  SellerApplicationStatus,
  {
    readonly label: string;
    readonly variant: 'warning' | 'success' | 'outline';
    readonly icon: typeof Clock3;
  }
> = {
  pending: { label: 'Pending review', variant: 'warning', icon: Clock3 },
  approved: { label: 'Approved', variant: 'success', icon: BadgeCheck },
  rejected: { label: 'Not approved', variant: 'outline', icon: XCircle },
};

function ApplicationSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="grid gap-6">
      <span className="sr-only">Loading your seller application…</span>
      <div className="grid gap-2.5" aria-hidden="true">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <Skeleton className="h-44 w-full rounded-2xl" aria-hidden="true" />
      <Skeleton className="h-72 w-full rounded-2xl" aria-hidden="true" />
    </div>
  );
}

function ApplicationStatusCard({ application }: { readonly application: SellerApplicationDto }) {
  const meta = STATUS_META[application.status];
  const Icon = meta.icon;

  return (
    <Card className="gap-4">
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div className="grid gap-1">
            <CardTitle>
              {application.status === 'pending'
                ? 'Your application is under review'
                : application.status === 'rejected'
                  ? 'Your application was not approved'
                  : 'Your seller application was approved'}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Submitted {formatDate(application.createdAt)}
            </p>
          </div>
        </div>
        <Badge variant={meta.variant}>{meta.label}</Badge>
      </CardHeader>
      <CardContent className="grid gap-4">
        <dl className="grid gap-2.5 rounded-xl border border-border/80 bg-secondary/35 p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              Business name
            </dt>
            <dd className="mt-0.5 font-medium">{application.businessName}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              Document on file
            </dt>
            <dd className="mt-0.5 font-medium">
              {application.hasDocument
                ? 'Reference recorded (not uploaded)'
                : 'No document reference recorded'}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              Business description
            </dt>
            <dd className="mt-1 leading-relaxed whitespace-pre-line text-foreground/85">
              {application.businessDescription}
            </dd>
          </div>
          {application.reviewedAt ? (
            <div>
              <dt className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                Reviewed
              </dt>
              <dd className="mt-0.5 font-medium">{formatDateTime(application.reviewedAt)}</dd>
            </div>
          ) : null}
        </dl>

        {application.status === 'pending' ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            An admin will review your application. This page will show the outcome once a decision
            is made; you cannot submit another application while one is pending.
          </p>
        ) : null}

        {application.status === 'rejected' ? (
          <FormAlert variant="warning" title="Reason from the review team">
            {application.rejectionReason?.trim() ||
              'No reason was recorded. You can update your details and submit a new application below.'}
          </FormAlert>
        ) : null}
      </CardContent>
    </Card>
  );
}

/**
 * Become a Seller flow (UD-05): shows the latest application status, lets
 * buyers apply or re-apply after rejection, and redirects approved applicants
 * to the seller dashboard. Private document uploads are not connected yet, so
 * the form honestly asks for an opaque reference instead.
 */
export function BecomeSellerView() {
  const applicationQuery = useMySellerApplication();
  const submitMutation = useSubmitSellerApplication();
  const pending = submitMutation.isPending;
  const redirectStartedRef = useRef(false);

  const application = applicationQuery.data ?? null;

  const form = useAppForm<SellerApplicationFormInput, unknown, SellerApplicationFormValues>({
    resolver: createFormResolver(sellerApplicationFormSchema),
    defaultValues: EMPTY_FORM,
  });

  const applicationStatus = application?.status;
  useEffect(() => {
    if (applicationStatus !== 'approved' || redirectStartedRef.current) {
      return;
    }
    redirectStartedRef.current = true;
    toast.success('Seller application approved', {
      description: 'Taking you to your seller dashboard…',
    });
    // Full navigation makes sure the refreshed BetterAuth session picks up the
    // new seller role before the seller layout guard runs.
    window.location.replace('/dashboard/seller');
  }, [applicationStatus]);

  if (applicationQuery.isPending) {
    return <ApplicationSkeleton />;
  }

  if (applicationQuery.isError && application === null) {
    return (
      <div className="grid gap-6">
        <DashboardPageHeader
          eyebrow="Selling"
          title="Become a Seller"
          description="Apply to open a seller account on Bechedaw.com."
        />
        <ErrorState
          title="Your application status could not be loaded"
          description="We could not check whether you already have a seller application. Please try again in a moment."
          error={applicationQuery.error}
          onRetry={() => void applicationQuery.refetch()}
          retryLabel="Reload status"
        />
      </div>
    );
  }

  if (application?.status === 'approved') {
    return (
      <div className="grid gap-6">
        <DashboardPageHeader
          eyebrow="Selling"
          title="Seller application approved"
          description="Your account has been approved for selling."
        />
        <Card className="gap-4">
          <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success">
              <BadgeCheck className="size-6" aria-hidden="true" />
            </span>
            <p role="status" className="font-display text-xl font-semibold">
              Redirecting you to the seller dashboard…
            </p>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              If nothing happens, use the link below to continue.
            </p>
            <Button asChild>
              <Link href="/dashboard/seller">Open seller dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const showForm = application === null || application.status === 'rejected';
  const rootError = getRootFormError(form.formState.errors as Partial<Record<string, unknown>>);

  const handleSubmit = async (values: SellerApplicationFormValues) => {
    form.clearErrors('root.server');
    try {
      await submitMutation.mutateAsync({
        businessName: values.businessName,
        businessDescription: values.businessDescription,
        nidOrDocument: values.nidOrDocument,
      });
      toast.success('Application submitted', {
        description: 'An admin will review your seller application.',
      });
      form.reset(EMPTY_FORM);
    } catch (error) {
      if (isApiError(error) && error.code === 'APPLICATION_PENDING') {
        await applicationQuery.refetch();
        toast.info('You already have a pending application', {
          description: 'We refreshed its latest status for you.',
        });
        return;
      }
      applyApiErrorToForm(error, form.setError, {
        fieldMap: {
          businessName: 'businessName',
          businessDescription: 'businessDescription',
          nidOrDocument: 'nidOrDocument',
        },
        setRootWhenFieldsExist: true,
      });
    }
  };

  return (
    <div className="grid gap-6">
      <DashboardPageHeader
        eyebrow="Selling"
        title="Become a Seller"
        description="Open a seller account to list pre-loved items. Applications are reviewed by an admin before your shop goes live."
        actions={
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link href="/become-a-seller">How selling works</Link>
          </Button>
        }
      />

      {application !== null ? <ApplicationStatusCard application={application} /> : null}

      {application?.status === 'pending' ? (
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => void applicationQuery.refetch()}
            disabled={applicationQuery.isFetching}
          >
            <RefreshCw
              className={
                applicationQuery.isFetching ? 'animate-spin motion-reduce:animate-none' : undefined
              }
              aria-hidden="true"
            />
            {applicationQuery.isFetching ? 'Refreshing…' : 'Refresh status'}
          </Button>
          {applicationQuery.isError ? (
            <p className="text-xs text-destructive">
              Could not refresh right now. Showing the last loaded status.
            </p>
          ) : null}
        </div>
      ) : null}

      {showForm ? (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <Card className="gap-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Store className="size-4 text-primary" aria-hidden="true" />
                {application?.status === 'rejected'
                  ? 'Submit a new application'
                  : 'Tell us about your shop'}
              </CardTitle>
              <p className="text-sm leading-relaxed text-muted-foreground">
                These details are shown to the admin reviewing your application. Your account stays
                a buyer account until the application is approved.
              </p>
            </CardHeader>
            <CardContent className="grid gap-4">
              <FormAlert variant="info" title="Private document upload isn't available yet">
                Secure file uploads are not connected in this build. Enter an opaque reference for
                the ID or document you will share with the review team (for example{' '}
                <span className="font-mono text-xs">nid-ref-2026-01</span> instead of a public
                link). Don&apos;t paste a URL or sensitive numbers here.
              </FormAlert>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} noValidate className="grid gap-4">
                  {rootError ? <FormAlert variant="error" message={rootError} /> : null}

                  <FormField
                    control={form.control}
                    name="businessName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business or shop name</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            autoComplete="organization"
                            maxLength={100}
                            placeholder="e.g. Second Chapter Books"
                            disabled={pending}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="businessDescription"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business description</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            rows={5}
                            maxLength={2000}
                            placeholder="What do you sell, where are you based and how do you pack and ship items?"
                            disabled={pending}
                          />
                        </FormControl>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          At least 20 characters. This helps admins understand your shop.
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="nidOrDocument"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Private document reference</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            autoComplete="off"
                            maxLength={512}
                            placeholder="e.g. nid-ref-2026-01"
                            disabled={pending}
                          />
                        </FormControl>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          A short reference without spaces or URLs. The review team will follow up
                          to collect your document securely.
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex flex-wrap gap-2">
                    <Button type="submit" disabled={pending}>
                      {pending ? (
                        <>
                          <LoaderCircle
                            className="animate-spin motion-reduce:animate-none"
                            aria-hidden="true"
                          />
                          Submitting…
                        </>
                      ) : application?.status === 'rejected' ? (
                        'Submit new application'
                      ) : (
                        'Submit application'
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>

          <Card className="gap-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="size-4 text-primary" aria-hidden="true" />
                How the review works
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 text-sm leading-relaxed text-muted-foreground">
              <div className="flex items-start gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-primary">
                  1
                </span>
                <p>
                  Submit your shop details. Your account stays a buyer account while the application
                  is pending.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-primary">
                  2
                </span>
                <p>
                  An admin reviews your application and document reference. You cannot submit a
                  second application while one is pending.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-primary">
                  3
                </span>
                <p>
                  If approved, you are redirected to the seller dashboard. If not approved, the
                  reason is shown and you can apply again.
                </p>
              </div>
              <div className="flex items-start gap-2.5 rounded-xl border border-border/80 bg-secondary/40 px-3.5 py-3 text-xs">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <p>
                  Document references are sent to the review API only. Never enter passwords, card
                  numbers or other secrets in this form.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
