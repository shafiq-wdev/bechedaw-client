'use client';

import Link from 'next/link';
import { BadgeCheck, Clock3, LogOut, Mail, RefreshCw, Store, XCircle } from 'lucide-react';
import { BrandLogo } from '@/components/layout/brand-logo';
import { InlineError } from '@/components/shared/inline-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { SessionUserView } from '@/features/auth/session';
import { useMySellerApplication } from '@/features/seller/hooks';
import { authClient } from '@/lib/auth/auth-client';
import { formatDate, formatDateTime } from '@/lib/utils/format';

interface SellerApprovalStatusProps {
  readonly user: SessionUserView;
  readonly onSignOut: () => void | Promise<void>;
}

/**
 * Focused status screen for signed-in sellers whose application is pending or
 * rejected. Seller-only endpoints require an approved seller, so this screen
 * avoids calling them and shows the latest application details instead.
 */
export function SellerApprovalStatus({ user, onSignOut }: SellerApprovalStatusProps) {
  const applicationQuery = useMySellerApplication();
  const { refetch: refetchSession } = authClient.useSession();

  const isRejected = user.sellerStatus === 'rejected';
  const application = applicationQuery.data ?? null;
  const rejectionReason = application?.rejectionReason?.trim();
  const refreshing = applicationQuery.isFetching;

  const handleRefresh = async () => {
    await Promise.allSettled([applicationQuery.refetch(), refetchSession()]);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="mx-auto flex w-full max-w-6xl items-center px-4 py-5 sm:px-6 lg:px-8">
        <BrandLogo />
      </header>

      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12"
      >
        <div className="grid w-full max-w-2xl gap-5">
          <Card className="overflow-hidden border-border/90 shadow-soft">
            <CardContent className="grid gap-6 p-6 sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <span
                  className={
                    isRejected
                      ? 'flex size-12 shrink-0 items-center justify-center rounded-2xl bg-warning-soft text-warning'
                      : 'flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary'
                  }
                >
                  {isRejected ? (
                    <XCircle className="size-6" aria-hidden="true" />
                  ) : (
                    <Clock3 className="size-6" aria-hidden="true" />
                  )}
                </span>
                <div className="grid gap-2">
                  <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">
                    Seller dashboard
                  </p>
                  <h1 className="font-display text-3xl leading-[1.08] font-semibold tracking-[-0.025em] sm:text-4xl">
                    {isRejected
                      ? 'Your seller application wasn’t approved'
                      : 'Your seller application is under review'}
                  </h1>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {isRejected
                      ? 'Seller tools are unavailable while your application is not approved.'
                      : 'Seller tools unlock once an admin approves your application. We’ll update your access as soon as a decision is made.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={isRejected ? 'warning' : 'secondary'}>
                  {isRejected ? 'Application not approved' : 'Pending review'}
                </Badge>
                {user.name ? (
                  <span className="text-xs text-muted-foreground">Signed in as {user.name}</span>
                ) : null}
              </div>

              {isRejected ? (
                <div className="rounded-2xl border border-warning/25 bg-warning-soft/60 p-4 sm:p-5">
                  <p className="text-xs font-semibold tracking-[0.08em] text-warning uppercase">
                    Reason from the review team
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-foreground/90">
                    {rejectionReason ||
                      'No reason was recorded. Contact support if you need help understanding this decision.'}
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-border/80 bg-secondary/40 p-4 sm:p-5">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {application
                      ? 'Your application has been received and is waiting for an admin to review it.'
                      : 'Your seller account is waiting for admin approval. No further action is needed right now.'}
                  </p>
                </div>
              )}

              {applicationQuery.isError ? (
                <InlineError
                  title="Latest application details could not be loaded"
                  error={applicationQuery.error}
                  onRetry={() => void applicationQuery.refetch()}
                  retryLabel="Reload details"
                />
              ) : null}

              {application ? (
                <dl className="grid gap-4 rounded-2xl border border-border/80 bg-card p-4 text-sm sm:grid-cols-2 sm:p-5">
                  <div className="grid gap-1">
                    <dt className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                      Shop name
                    </dt>
                    <dd className="font-medium">{application.businessName}</dd>
                  </div>
                  <div className="grid gap-1">
                    <dt className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                      Submitted
                    </dt>
                    <dd className="font-medium">{formatDate(application.createdAt)}</dd>
                  </div>
                  {application.reviewedAt ? (
                    <div className="grid gap-1">
                      <dt className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                        Reviewed
                      </dt>
                      <dd className="font-medium">{formatDateTime(application.reviewedAt)}</dd>
                    </div>
                  ) : null}
                  <div className="grid gap-1 sm:col-span-2">
                    <dt className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                      Business description
                    </dt>
                    <dd className="leading-relaxed whitespace-pre-line text-muted-foreground">
                      {application.businessDescription}
                    </dd>
                  </div>
                </dl>
              ) : !applicationQuery.isPending && !applicationQuery.isError ? (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  No seller application record was found for this account. If you believe this is a
                  mistake, contact support.
                </p>
              ) : null}

              <div className="flex flex-wrap gap-2 border-t border-border/70 pt-5">
                {isRejected ? (
                  <Button asChild>
                    <Link href="/contact">
                      <Mail aria-hidden="true" />
                      Contact support
                    </Link>
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant={isRejected ? 'outline' : 'default'}
                  onClick={() => void handleRefresh()}
                  disabled={refreshing}
                >
                  <RefreshCw
                    className={refreshing ? 'animate-spin motion-reduce:animate-none' : undefined}
                    aria-hidden="true"
                  />
                  {refreshing ? 'Checking…' : 'Check status again'}
                </Button>
                <Button asChild variant="outline">
                  <Link href="/listings">
                    <Store aria-hidden="true" />
                    Browse listings
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="text-destructive hover:bg-destructive/8 hover:text-destructive"
                  onClick={() => void onSignOut()}
                >
                  <LogOut aria-hidden="true" />
                  Log out
                </Button>
              </div>
            </CardContent>
          </Card>

          <p className="flex items-start justify-center gap-2 text-center text-xs leading-relaxed text-muted-foreground">
            <BadgeCheck className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span>
              Approved sellers can manage listings, fulfil sales and track purchases from the seller
              dashboard.
            </span>
          </p>
        </div>
      </main>
    </div>
  );
}
