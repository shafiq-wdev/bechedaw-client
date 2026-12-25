'use client';

import { useEffect } from 'react';
import { BadgeCheck, LoaderCircle, Mail, Save, ShieldCheck, Store } from 'lucide-react';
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
import { useMyProfile, useUpdateMyProfile, useUpdateSellerProfile } from '@/features/users/hooks';
import { applyApiErrorToForm, getRootFormError } from '@/lib/api/form-errors';
import { authClient } from '@/lib/auth/auth-client';
import { createFormResolver, useAppForm } from '@/lib/forms/use-app-form';
import { formatDate } from '@/lib/utils/format';
import type { UpdateMyProfileInput, UpdateSellerProfileInput, UserProfileDto } from '@/types/user';
import {
  sellerProfileFormSchema,
  type SellerProfileFormInput,
  type SellerProfileFormValues,
} from '../validation';

const EMPTY_SELLER_PROFILE_FORM: SellerProfileFormInput = {
  name: '',
  businessName: '',
  businessDescription: '',
  phone: '',
  profileImage: '',
  address: '',
};

function toFormValues(profile: UserProfileDto): SellerProfileFormInput {
  return {
    name: profile.name,
    businessName: profile.businessName ?? '',
    businessDescription: profile.businessDescription ?? '',
    phone: profile.phone ?? '',
    profileImage: profile.profileImage ?? '',
    address: profile.address ?? '',
  };
}

interface SellerProfilePayloads {
  readonly account: UpdateMyProfileInput | null;
  readonly seller: UpdateSellerProfileInput | null;
}

function buildUpdatePayloads(
  profile: UserProfileDto,
  values: SellerProfileFormValues,
): SellerProfilePayloads {
  let account: {
    name?: string;
  } | null = null;
  const seller: {
    businessName?: string | null;
    businessDescription?: string | null;
    phone?: string | null;
    profileImage?: string | null;
    address?: string | null;
  } = {};

  const nextName = values.name.trim();
  if (nextName !== profile.name) {
    account = { name: nextName };
  }

  const nextBusinessName = values.businessName.trim();
  if (nextBusinessName !== (profile.businessName ?? '')) {
    seller.businessName = nextBusinessName.length > 0 ? nextBusinessName : null;
  }

  const nextBusinessDescription = values.businessDescription.trim();
  if (nextBusinessDescription !== (profile.businessDescription ?? '')) {
    seller.businessDescription =
      nextBusinessDescription.length > 0 ? nextBusinessDescription : null;
  }

  const nextPhone = values.phone.trim();
  if (nextPhone !== (profile.phone ?? '')) {
    seller.phone = nextPhone.length > 0 ? nextPhone : null;
  }

  const nextImage = values.profileImage.trim();
  if (nextImage !== (profile.profileImage ?? '')) {
    seller.profileImage = nextImage.length > 0 ? nextImage : null;
  }

  const nextAddress = values.address.trim();
  if (nextAddress !== (profile.address ?? '')) {
    seller.address = nextAddress.length > 0 ? nextAddress : null;
  }

  return {
    account,
    seller: Object.keys(seller).length > 0 ? seller : null,
  };
}

function SellerProfileSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="grid gap-6">
      <span className="sr-only">Loading seller profile…</span>
      <div className="grid gap-2.5" aria-hidden="true">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="grid gap-6" aria-hidden="true">
          <Skeleton className="h-72 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
        <Skeleton className="h-[26rem] w-full rounded-2xl" aria-hidden="true" />
      </div>
    </div>
  );
}

/** Seller profile management: name via `/me`, shop/contact fields via `/seller-profile` (SD-06). */
export function SellerProfileView() {
  const profileQuery = useMyProfile();
  const accountMutation = useUpdateMyProfile();
  const sellerMutation = useUpdateSellerProfile();
  const { refetch: refetchSession } = authClient.useSession();
  const pending = accountMutation.isPending || sellerMutation.isPending;

  const form = useAppForm<SellerProfileFormInput, unknown, SellerProfileFormValues>({
    resolver: createFormResolver(sellerProfileFormSchema),
    defaultValues: EMPTY_SELLER_PROFILE_FORM,
  });

  const profile = profileQuery.data;

  useEffect(() => {
    if (profile) {
      form.reset(toFormValues(profile));
    }
    // Reset only when the loaded profile identity changes so background
    // refetches never overwrite edits in progress.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  if (profileQuery.isPending) {
    return <SellerProfileSkeleton />;
  }

  if (profileQuery.isError && profile === undefined) {
    return (
      <div className="grid gap-6">
        <DashboardPageHeader
          eyebrow="Account"
          title="Seller Profile"
          description="Manage your shop details and contact information."
        />
        <ErrorState
          title="Seller profile could not be loaded"
          description="We could not load your seller profile right now. Please try again in a moment."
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
  const watchedName = (form.watch('name') || profile.name).trim() || profile.name;
  const watchedImage = (form.watch('profileImage') ?? '').trim();
  const watchedBusinessName = (form.watch('businessName') ?? '').trim();
  const watchedBusinessDescription = (form.watch('businessDescription') ?? '').trim();

  const handleSubmit = async (values: SellerProfileFormValues) => {
    form.clearErrors('root.server');
    const payloads = buildUpdatePayloads(profile, values);
    if (payloads.account === null && payloads.seller === null) {
      toast.info('No changes to save', {
        description: 'Update a field before saving your profile.',
      });
      return;
    }

    try {
      let updated = profile;
      if (payloads.account !== null) {
        updated = await accountMutation.mutateAsync(payloads.account);
      }
      if (payloads.seller !== null) {
        updated = await sellerMutation.mutateAsync(payloads.seller);
      }
      await refetchSession();
      form.reset(toFormValues(updated));
      toast.success('Seller profile updated', {
        description: 'Your shop details and contact information have been saved.',
      });
    } catch (error) {
      applyApiErrorToForm(error, form.setError, {
        fieldMap: {
          name: 'name',
          businessName: 'businessName',
          businessDescription: 'businessDescription',
          phone: 'phone',
          profileImage: 'profileImage',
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
        title="Seller Profile"
        description="Manage your public shop details and the contact information buyers use to reach you about orders."
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            noValidate
            className="grid gap-6"
            aria-busy={pending}
          >
            {rootError ? <FormAlert variant="error" message={rootError} /> : null}

            <Card className="gap-4">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Store className="size-4 text-primary" aria-hidden="true" />
                  Shop details
                </CardTitle>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  These details help buyers understand who they are buying from.
                </p>
              </CardHeader>
              <CardContent className="grid gap-5">
                <FormField
                  control={form.control}
                  name="businessName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business or shop name</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value ?? ''}
                          autoComplete="organization"
                          maxLength={100}
                          placeholder="e.g. Second Chapter Books"
                          disabled={pending}
                        />
                      </FormControl>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        2-100 characters, or leave empty to remove your shop name.
                      </p>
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
                          value={field.value ?? ''}
                          rows={5}
                          maxLength={2000}
                          placeholder="What you sell, where you are based and how you pack and ship items."
                          disabled={pending}
                        />
                      </FormControl>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        Up to 2000 characters, or leave empty to remove the description.
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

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
                          placeholder="https://example.com/your-shop-photo.jpg"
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
              </CardContent>
            </Card>

            <Card className="gap-4">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="size-4 text-primary" aria-hidden="true" />
                  Account and contact
                </CardTitle>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Keep your name and contact details current so buyers can reach you about orders.
                </p>
              </CardHeader>
              <CardContent className="grid gap-5">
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
                    htmlFor="seller-profile-email-display"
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
                      id="seller-profile-email-display"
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
                        7-15 digits with optional +, spaces or hyphens. Used for order contact and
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
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        Up to 500 characters. Kept private from public listings.
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex flex-wrap items-center gap-3 border-t border-border/70 pt-5">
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
              </CardContent>
            </Card>
          </form>
        </Form>

        <div className="grid gap-6">
          <Card className="gap-4">
            <CardHeader>
              <CardTitle>Seller profile preview</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="flex items-center gap-4">
                <UserAvatar name={watchedName} image={watchedImage || null} size="xl" />
                <div className="min-w-0">
                  <p className="truncate font-display text-xl leading-tight font-semibold">
                    {watchedName}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">{profile.email}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge variant="secondary">Seller</Badge>
                    <Badge variant="success">
                      <BadgeCheck aria-hidden="true" />
                      Approved seller
                    </Badge>
                  </div>
                </div>
              </div>

              {watchedBusinessName || watchedBusinessDescription ? (
                <div className="grid gap-1.5 border-t border-border/70 pt-4">
                  {watchedBusinessName ? (
                    <p className="font-display text-lg leading-snug font-semibold">
                      {watchedBusinessName}
                    </p>
                  ) : null}
                  {watchedBusinessDescription ? (
                    <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                      {watchedBusinessDescription}
                    </p>
                  ) : null}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-border bg-secondary/30 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
                  Add a shop name and description so buyers know who they are buying from.
                </p>
              )}

              <dl className="grid gap-2.5 border-t border-border/70 pt-4 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Member since</dt>
                  <dd className="font-medium">{formatDate(profile.createdAt)}</dd>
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
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Account type</dt>
                  <dd className="font-medium">Approved seller</dd>
                </div>
              </dl>

              <div className="flex items-start gap-2.5 rounded-xl border border-border/80 bg-secondary/40 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  Your email and contact details stay private. Buyers only see the shop information
                  you choose to share.
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
