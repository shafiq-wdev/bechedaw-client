'use client';

import { useEffect } from 'react';
import { LoaderCircle, Mail, Save, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { ErrorState } from '@/components/shared/error-state';
import { FormAlert } from '@/components/shared/form-alert';
import { StarRating } from '@/components/shared/star-rating';
import { UserAvatar } from '@/components/shared/user-avatar';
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
import { useMyProfile, useUpdateMyProfile } from '@/features/users/hooks';
import {
  profileFormSchema,
  type ProfileFormInput,
  type ProfileFormValues,
} from '@/features/users/validation';
import { applyApiErrorToForm, getRootFormError } from '@/lib/api/form-errors';
import { authClient } from '@/lib/auth/auth-client';
import { createFormResolver, useAppForm } from '@/lib/forms/use-app-form';
import { formatDate } from '@/lib/utils/format';
import type { UpdateMyProfileInput, UserProfileDto } from '@/types/user';

function toFormValues(profile: UserProfileDto): ProfileFormInput {
  return {
    name: profile.name,
    profileImage: profile.profileImage ?? '',
    phone: profile.phone ?? '',
    address: profile.address ?? '',
  };
}

function buildUpdatePayload(
  profile: UserProfileDto,
  values: ProfileFormValues,
): UpdateMyProfileInput | null {
  const payload: {
    name?: string;
    profileImage?: string | null;
    phone?: string | null;
    address?: string | null;
  } = {};

  if (values.name.trim() !== profile.name) {
    payload.name = values.name.trim();
  }

  const nextImage = values.profileImage.trim();
  const currentImage = profile.profileImage ?? '';
  if (nextImage !== currentImage) {
    payload.profileImage = nextImage.length > 0 ? nextImage : null;
  }

  const nextPhone = values.phone.trim();
  const currentPhone = profile.phone ?? '';
  if (nextPhone !== currentPhone) {
    payload.phone = nextPhone.length > 0 ? nextPhone : null;
  }

  const nextAddress = values.address.trim();
  const currentAddress = profile.address ?? '';
  if (nextAddress !== currentAddress) {
    payload.address = nextAddress.length > 0 ? nextAddress : null;
  }

  return Object.keys(payload).length > 0 ? payload : null;
}

function ProfileSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="grid gap-6">
      <span className="sr-only">Loading your profile…</span>
      <div className="grid gap-2.5" aria-hidden="true">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Skeleton className="h-[32rem] w-full rounded-2xl" aria-hidden="true" />
        <Skeleton className="h-80 w-full rounded-2xl" aria-hidden="true" />
      </div>
    </div>
  );
}

const ROLE_LABELS: Record<UserProfileDto['role'], string> = {
  admin: 'Admin',
  seller: 'Seller',
  user: 'Buyer',
};

const SELLER_STATUS_LABELS: Record<NonNullable<UserProfileDto['sellerStatus']>, string> = {
  pending: 'Seller application pending',
  approved: 'Approved seller',
  rejected: 'Seller application not approved',
};

/** Profile management with live updates to name, photo URL, phone and address (UD-06). */
export function ProfileView() {
  const profileQuery = useMyProfile();
  const updateMutation = useUpdateMyProfile();
  const { refetch: refetchSession } = authClient.useSession();
  const pending = updateMutation.isPending;

  const form = useAppForm<ProfileFormInput, unknown, ProfileFormValues>({
    resolver: createFormResolver(profileFormSchema),
    defaultValues: {
      name: '',
      profileImage: '',
      phone: '',
      address: '',
    },
  });

  const profile = profileQuery.data;

  useEffect(() => {
    if (profile) {
      form.reset(toFormValues(profile));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  if (profileQuery.isPending) {
    return <ProfileSkeleton />;
  }

  if (profileQuery.isError && profile === undefined) {
    return (
      <div className="grid gap-6">
        <DashboardPageHeader
          eyebrow="Account"
          title="Profile Settings"
          description="Manage how you appear across Bechedaw.com."
        />
        <ErrorState
          title="Profile could not be loaded"
          description="We could not load your profile right now. Please try again in a moment."
          error={profileQuery.error}
          onRetry={() => void profileQuery.refetch()}
          retryLabel="Reload profile"
        />
      </div>
    );
  }

  if (profile === undefined) {
    return null;
  }

  const rootError = getRootFormError(form.formState.errors as Partial<Record<string, unknown>>);
  const watchedName = form.watch('name') || profile.name;
  const watchedImage = (form.watch('profileImage') ?? '').trim();

  const handleSubmit = async (values: ProfileFormValues) => {
    form.clearErrors('root.server');
    const payload = buildUpdatePayload(profile, values);
    if (payload === null) {
      toast.info('No changes to save', {
        description: 'Update a field before saving your profile.',
      });
      return;
    }

    try {
      const updated = await updateMutation.mutateAsync(payload);
      await refetchSession();
      form.reset(toFormValues(updated));
      toast.success('Profile updated', {
        description: 'Your profile details have been saved.',
      });
    } catch (error) {
      applyApiErrorToForm(error, form.setError, {
        fieldMap: {
          name: 'name',
          profileImage: 'profileImage',
          phone: 'phone',
          address: 'address',
        },
        setRootWhenFieldsExist: true,
      });
    }
  };

  return (
    <div className="grid gap-6">
      <DashboardPageHeader
        eyebrow="Account"
        title="Profile Settings"
        description="Update your public name, photo link and contact details. Your email address stays tied to your login."
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card className="gap-4">
          <CardHeader>
            <CardTitle>Edit profile</CardTitle>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Only changed fields are sent when you save. Clear a field to remove that detail from
              your profile.
            </p>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} noValidate className="grid gap-5">
                {rootError ? <FormAlert variant="error" message={rootError} /> : null}

                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full name</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          autoComplete="name"
                          maxLength={80}
                          placeholder="Your full name"
                          disabled={pending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-2">
                  <label
                    htmlFor="profile-email-display"
                    className="text-sm leading-none font-medium text-foreground"
                  >
                    Email address
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <Input
                      id="profile-email-display"
                      value={profile.email}
                      readOnly
                      disabled
                      className="pl-10"
                    />
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Email changes are not available in this build.
                  </p>
                </div>

                <FormField
                  control={form.control}
                  name="profileImage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Profile image URL</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value ?? ''}
                          type="url"
                          inputMode="url"
                          autoComplete="photo"
                          maxLength={2048}
                          placeholder="https://example.com/your-photo.jpg"
                          disabled={pending}
                        />
                      </FormControl>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        Public http(s) image link. Image uploads aren&apos;t connected yet; leave
                        this empty to remove your photo.
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone number</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value ?? ''}
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          maxLength={24}
                          placeholder="+880 1XXX XXXXXX"
                          disabled={pending}
                        />
                      </FormControl>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        7-15 digits with optional +, spaces or hyphens. Used to prefill checkout and
                        kept private from public listings.
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          value={field.value ?? ''}
                          rows={3}
                          maxLength={500}
                          autoComplete="street-address"
                          placeholder="House, road, area, city"
                          disabled={pending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex flex-wrap items-center gap-3">
                  <Button type="submit" disabled={pending}>
                    {pending ? (
                      <>
                        <LoaderCircle
                          className="animate-spin motion-reduce:animate-none"
                          aria-hidden="true"
                        />
                        Saving…
                      </>
                    ) : (
                      <>
                        <Save aria-hidden="true" />
                        Save changes
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={pending}
                    onClick={() => {
                      form.reset(toFormValues(profile));
                      form.clearErrors();
                    }}
                  >
                    Reset
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="grid gap-6">
          <Card className="gap-4">
            <CardHeader>
              <CardTitle>Profile preview</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="flex items-center gap-4">
                <UserAvatar name={watchedName} image={watchedImage || null} size="xl" />
                <div className="min-w-0">
                  <p className="truncate font-display text-xl leading-tight font-semibold">
                    {watchedName || profile.name}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">{profile.email}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge variant="secondary">{ROLE_LABELS[profile.role]}</Badge>
                    {profile.sellerStatus ? (
                      <Badge variant="outline">{SELLER_STATUS_LABELS[profile.sellerStatus]}</Badge>
                    ) : null}
                  </div>
                </div>
              </div>

              <dl className="grid gap-2.5 border-t border-border/70 pt-4 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Member since</dt>
                  <dd className="font-medium">{formatDate(profile.createdAt)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Saved items</dt>
                  <dd className="font-medium">{profile.wishlistCount}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Seller rating</dt>
                  <dd className="font-medium">
                    {profile.sellerRating.count > 0 ? (
                      <StarRating
                        rating={profile.sellerRating.average}
                        count={profile.sellerRating.count}
                        size="sm"
                        showValue
                      />
                    ) : (
                      'No ratings yet'
                    )}
                  </dd>
                </div>
              </dl>

              {profile.businessName || profile.businessDescription ? (
                <div className="grid gap-1.5 border-t border-border/70 pt-4 text-sm">
                  <p className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                    Business
                  </p>
                  {profile.businessName ? (
                    <p className="font-semibold">{profile.businessName}</p>
                  ) : null}
                  {profile.businessDescription ? (
                    <p className="leading-relaxed whitespace-pre-line text-muted-foreground">
                      {profile.businessDescription}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className="flex items-start gap-2.5 rounded-xl border border-border/80 bg-secondary/40 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  Your email and contact details are visible only to you and the teams that need
                  them to fulfil your orders.
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
