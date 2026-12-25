'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ArrowLeft, ImagePlus, Info, LoaderCircle, Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ErrorState } from '@/components/shared/error-state';
import { FormAlert } from '@/components/shared/form-alert';
import { InlineError } from '@/components/shared/inline-error';
import { ThumbnailImage } from '@/components/shared/thumbnail-image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { DashboardPageHeader } from '@/features/dashboard/components/dashboard-page-header';
import { useActiveCategories } from '@/features/categories/hooks';
import { isApiError } from '@/lib/api/client';
import { applyApiErrorToForm, getRootFormError } from '@/lib/api/form-errors';
import { createFormResolver, useAppForm } from '@/lib/forms/use-app-form';
import type { SellerListingDto, UpdateSellerListingInput } from '@/types/listing';
import { useCreateSellerListing, useSellerListing, useUpdateSellerListing } from '../hooks';
import { isPublicSellerListingStatus, SELLER_LISTING_CONDITION_OPTIONS } from '../presentation';
import { listingFormSchema, type ListingFormInput, type ListingFormValues } from '../validation';

const EMPTY_LISTING_FORM: ListingFormInput = {
  title: '',
  description: '',
  images: [''],
  price: '',
  categoryId: '',
  condition: 'used',
  location: '',
};

function toFormValues(listing: SellerListingDto): ListingFormInput {
  return {
    title: listing.title,
    description: listing.description,
    images: listing.images.length > 0 ? [...listing.images] : [''],
    price: String(listing.price),
    categoryId: listing.categoryId,
    condition: listing.condition,
    location: listing.location,
  };
}

function areStringArraysEqual(left: readonly string[], right: readonly string[]): boolean {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

function buildUpdatePayload(
  listing: SellerListingDto,
  values: ListingFormValues,
): UpdateSellerListingInput {
  const payload: {
    title?: string;
    description?: string;
    images?: string[];
    price?: number;
    categoryId?: string;
    condition?: SellerListingDto['condition'];
    location?: string;
  } = {};

  if (values.title !== listing.title) {
    payload.title = values.title;
  }
  if (values.description !== listing.description) {
    payload.description = values.description;
  }
  if (!areStringArraysEqual(values.images, listing.images)) {
    payload.images = values.images;
  }
  if (Number(values.price) !== listing.price) {
    payload.price = Number(values.price);
  }
  if (values.categoryId !== listing.categoryId) {
    payload.categoryId = values.categoryId;
  }
  if (values.condition !== listing.condition) {
    payload.condition = values.condition;
  }
  if (values.location !== listing.location) {
    payload.location = values.location;
  }

  return payload;
}

function ListingFormSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="grid gap-6">
      <span className="sr-only">Loading listing…</span>
      <div className="grid gap-2.5" aria-hidden="true">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)]">
        <div className="grid gap-6" aria-hidden="true">
          <Skeleton className="h-96 w-full rounded-2xl" />
          <Skeleton className="h-52 w-full rounded-2xl" />
        </div>
        <Skeleton className="h-80 w-full rounded-2xl" aria-hidden="true" />
      </div>
    </div>
  );
}

interface SellerListingFormProps {
  readonly mode: 'create' | 'edit';
  readonly listingId?: string;
}

/** Create/edit listing form backed by `/seller/listings` (SL-01, SL-02). */
export function SellerListingForm({ mode, listingId = '' }: SellerListingFormProps) {
  const router = useRouter();
  const isEdit = mode === 'edit';

  const listingQuery = useSellerListing(listingId, { enabled: isEdit });
  const categoriesQuery = useActiveCategories();
  const createMutation = useCreateSellerListing();
  const updateMutation = useUpdateSellerListing();

  const listing = isEdit ? listingQuery.data : undefined;
  const pending = createMutation.isPending || updateMutation.isPending;
  const readOnly = isEdit && listing?.status === 'sold';

  const form = useAppForm<ListingFormInput, unknown, ListingFormValues>({
    resolver: createFormResolver(listingFormSchema),
    defaultValues: EMPTY_LISTING_FORM,
  });
  // Image URLs are edited directly on the form values. This keeps add/remove
  // behavior simple and avoids depending on field-array type inference.
  const imageValues = form.watch('images') ?? [];
  const handleAddImage = () => {
    form.setValue('images', [...form.getValues('images'), ''], { shouldDirty: true });
  };
  const handleRemoveImage = (index: number) => {
    const next = form.getValues('images').filter((_, imageIndex) => imageIndex !== index);
    form.setValue('images', next, { shouldDirty: true, shouldValidate: true });
  };

  useEffect(() => {
    if (listing) {
      form.reset(toFormValues(listing));
    }
    // Reset only when the loaded listing identity changes so background
    // refetches never overwrite edits in progress.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listing?.id]);

  if (isEdit && listingQuery.isPending) {
    return <ListingFormSkeleton />;
  }

  if (isEdit && listingQuery.isError) {
    const notFound = isApiError(listingQuery.error) && listingQuery.error.status === 404;
    return (
      <div className="grid gap-6">
        <Link
          href="/dashboard/seller/listings"
          className="inline-flex w-fit items-center gap-2 rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All listings
        </Link>
        <ErrorState
          title={notFound ? 'Listing not found' : 'Listing could not be loaded'}
          description={
            notFound
              ? 'This listing does not exist or is not part of your seller account. Check your listings for the right one.'
              : 'We could not load this listing right now. Please try again in a moment.'
          }
          error={notFound ? undefined : listingQuery.error}
          onRetry={notFound ? undefined : () => void listingQuery.refetch()}
          retryLabel="Reload listing"
          homeHref="/dashboard/seller/listings"
          homeLabel="Back to listings"
          className="mx-auto w-full max-w-xl"
        />
      </div>
    );
  }

  if (isEdit && listing === undefined) {
    return null;
  }

  const categoryOptions = categoriesQuery.data ?? [];
  const showCurrentCategoryFallback =
    listing !== undefined &&
    !categoryOptions.some((category) => category.id === listing.categoryId);
  const selectCategories = [
    ...categoryOptions.map((category) => ({ id: category.id, name: category.name })),
    ...(showCurrentCategoryFallback && listing !== undefined
      ? [
          {
            id: listing.categoryId,
            name: categoriesQuery.isError
              ? listing.category.name
              : `${listing.category.name} (inactive)`,
          },
        ]
      : []),
  ];

  const rootError = getRootFormError(form.formState.errors as Partial<Record<string, unknown>>);

  const handleSubmit = async (values: ListingFormValues) => {
    form.clearErrors('root.server');

    if (isEdit && listing !== undefined) {
      const payload = buildUpdatePayload(listing, values);
      if (Object.keys(payload).length === 0) {
        toast.info('No changes to save', {
          description: 'Update a field before saving your listing.',
        });
        return;
      }

      try {
        const updated = await updateMutation.mutateAsync({
          listingId: listing.id,
          input: payload,
        });
        toast.success('Listing updated', {
          description:
            updated.status === 'pending'
              ? 'Your changes were saved and the listing is pending review.'
              : 'Your changes have been saved.',
        });
        router.push('/dashboard/seller/listings');
      } catch (error) {
        applyApiErrorToForm(error, form.setError, {
          fieldMap: {
            title: 'title',
            description: 'description',
            images: 'images',
            price: 'price',
            categoryId: 'categoryId',
            condition: 'condition',
            location: 'location',
          },
          setRootWhenFieldsExist: true,
        });
      }
      return;
    }

    try {
      await createMutation.mutateAsync({
        ...values,
        price: Number(values.price),
      });
      toast.success('Listing created', {
        description: 'Your listing was submitted for review before it can go live.',
      });
      router.push('/dashboard/seller/listings');
    } catch (error) {
      applyApiErrorToForm(error, form.setError, {
        fieldMap: {
          title: 'title',
          description: 'description',
          images: 'images',
          price: 'price',
          categoryId: 'categoryId',
          condition: 'condition',
          location: 'location',
        },
        setRootWhenFieldsExist: true,
      });
    }
  };

  return (
    <div className="grid gap-6">
      <div className="grid gap-3">
        <Link
          href="/dashboard/seller/listings"
          className="inline-flex w-fit items-center gap-2 rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All listings
        </Link>
        <DashboardPageHeader
          eyebrow={isEdit ? 'Edit listing' : 'New listing'}
          title={isEdit ? (listing?.title ?? 'Edit Listing') : 'Create Listing'}
          description={
            isEdit
              ? 'Update the details buyers see. Significant changes to a live listing send it back for review.'
              : 'Add item details and public image URLs. New listings are saved as pending review before buyers can see them.'
          }
        />
      </div>

      {readOnly ? (
        <FormAlert variant="warning" title="This listing is sold">
          Sold listings are read-only so the item record stays accurate. You can still view it from
          your listings.
        </FormAlert>
      ) : null}

      {isEdit && listing?.status === 'rejected' ? (
        <FormAlert variant="warning" title="This listing was rejected">
          {listing.rejectionReason?.trim()
            ? `Reason: ${listing.rejectionReason.trim()} Saving changes resubmits it for review.`
            : 'Saving changes resubmits this listing for review.'}
        </FormAlert>
      ) : null}

      {isEdit && listing !== undefined && isPublicSellerListingStatus(listing.status) ? (
        <FormAlert variant="info" title="Live listing edits may need review">
          Changing the title, price, images, category or condition returns this listing to pending
          review before it goes live again.
        </FormAlert>
      ) : null}

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          noValidate
          className="grid gap-6"
          aria-busy={pending}
        >
          {rootError ? <FormAlert variant="error" message={rootError} /> : null}

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)]">
            <div className="grid gap-6">
              <Card className="gap-4">
                <CardHeader>
                  <CardTitle>Listing details</CardTitle>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Write a clear title and description, then set the price, category and condition.
                  </p>
                </CardHeader>
                <CardContent className="grid gap-5">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            maxLength={120}
                            placeholder="e.g. iPhone 12 64GB - Blue"
                            disabled={pending || readOnly}
                          />
                        </FormControl>
                        <FormDescription>
                          3-120 characters. Buyers see this first in search results.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            rows={6}
                            maxLength={5000}
                            placeholder="Describe the item, its condition and what is included."
                            disabled={pending || readOnly}
                          />
                        </FormControl>
                        <FormDescription>
                          10-5000 characters. Be specific about wear, accessories and pickup
                          details.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid gap-5 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="categoryId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          {categoriesQuery.isError ? (
                            <InlineError
                              title="Categories could not be loaded"
                              error={categoriesQuery.error}
                              onRetry={() => void categoriesQuery.refetch()}
                              retryLabel="Retry"
                            />
                          ) : null}
                          <Select
                            value={field.value.length > 0 ? field.value : undefined}
                            onValueChange={field.onChange}
                            disabled={
                              pending ||
                              readOnly ||
                              (categoriesQuery.isPending && listing === undefined)
                            }
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue
                                  placeholder={
                                    categoriesQuery.isPending
                                      ? 'Loading categories…'
                                      : 'Choose a category'
                                  }
                                />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {selectCategories.map((category) => (
                                <SelectItem key={category.id} value={category.id}>
                                  {category.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="condition"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Condition</FormLabel>
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                            disabled={pending || readOnly}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Choose a condition" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {SELLER_LISTING_CONDITION_OPTIONS.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Price (BDT)</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="number"
                              inputMode="decimal"
                              min="0"
                              step="0.01"
                              placeholder="e.g. 28500"
                              disabled={pending || readOnly}
                            />
                          </FormControl>
                          <FormDescription>Enter a price greater than 0.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Location</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              maxLength={100}
                              autoComplete="address-level2"
                              placeholder="e.g. Dhanmondi, Dhaka"
                              disabled={pending || readOnly}
                            />
                          </FormControl>
                          <FormDescription>Where the item is available.</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="gap-4">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ImagePlus className="size-4 text-primary" aria-hidden="true" />
                    Images
                  </CardTitle>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Add public http(s) image URLs. The first image is used as the cover photo on
                    listing cards.
                  </p>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <FormAlert variant="info" title="Image uploads aren't connected yet">
                    Enter links to images already hosted online. Make sure the links are public and
                    stay available.
                  </FormAlert>

                  <div className="grid gap-3">
                    {imageValues.map((_, index) => (
                      <FormField
                        key={index}
                        control={form.control}
                        name={`images.${index}`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              {index === 0 ? 'Cover image URL' : `Image ${index + 1} URL`}
                            </FormLabel>
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                              <ThumbnailImage
                                src={field.value}
                                alt={`Listing image ${index + 1} preview`}
                                className="size-16 rounded-xl"
                              />
                              <div className="grid min-w-0 flex-1 gap-2">
                                <FormControl>
                                  <Input
                                    {...field}
                                    value={field.value ?? ''}
                                    type="url"
                                    inputMode="url"
                                    maxLength={2048}
                                    placeholder="https://example.com/photo.jpg"
                                    disabled={pending || readOnly}
                                  />
                                </FormControl>
                                <FormMessage />
                              </div>
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                aria-label={`Remove image ${index + 1}`}
                                disabled={pending || readOnly || imageValues.length <= 1}
                                onClick={() => handleRemoveImage(index)}
                              >
                                <Trash2 aria-hidden="true" />
                              </Button>
                            </div>
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    className="w-fit"
                    disabled={pending || readOnly}
                    onClick={handleAddImage}
                  >
                    <Plus aria-hidden="true" />
                    Add another image
                  </Button>
                </CardContent>
              </Card>
            </div>

            <aside className="grid gap-6 xl:sticky xl:top-24">
              <Card className="gap-4">
                <CardHeader>
                  <CardTitle>Publish</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <div className="flex items-start gap-2.5 rounded-xl border border-border/80 bg-secondary/40 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
                    <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>
                      {isEdit
                        ? 'Only changed fields are sent when you save. The server decides whether a live listing needs re-review.'
                        : 'New listings are saved with pending status and become visible to buyers after an admin approves them.'}
                    </span>
                  </div>

                  <div className="grid gap-2.5">
                    <Button type="submit" disabled={pending || readOnly} className="w-full">
                      {pending ? (
                        <>
                          <LoaderCircle
                            className="animate-spin motion-reduce:animate-none"
                            aria-hidden="true"
                          />
                          {isEdit ? 'Saving…' : 'Creating…'}
                        </>
                      ) : (
                        <>
                          <Save aria-hidden="true" />
                          {isEdit ? 'Save changes' : 'Create listing'}
                        </>
                      )}
                    </Button>
                    <Button asChild variant="outline" className="w-full">
                      <Link href="/dashboard/seller/listings">Cancel</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </aside>
          </div>
        </form>
      </Form>
    </div>
  );
}
