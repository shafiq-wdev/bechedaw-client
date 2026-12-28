'use client';

import { FolderTree, LoaderCircle, Save } from 'lucide-react';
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { applyApiErrorToForm, getRootFormError } from '@/lib/api/form-errors';
import { createFormResolver, useAppForm } from '@/lib/forms/use-app-form';
import type { CategoryDto } from '@/types/category';
import { useCreateAdminCategory, useUpdateAdminCategory } from '../hooks';
import {
  categoryFormSchema,
  type CategoryFormInput,
  type CategoryFormValues,
} from '../validation';

interface CategoryFormDialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  /** Category to edit, or `null` to create a new one. */
  readonly category: CategoryDto | null;
}

interface CategoryFormDialogBodyProps {
  readonly open: boolean;
  readonly category: CategoryDto | null;
  readonly onOpenChange: (open: boolean) => void;
}

function CategoryFormDialogBody({ open, category, onOpenChange }: CategoryFormDialogBodyProps) {
  const createMutation = useCreateAdminCategory();
  const updateMutation = useUpdateAdminCategory();
  const pending = createMutation.isPending || updateMutation.isPending;
  const isEdit = category !== null;

  const form = useAppForm<CategoryFormInput, unknown, CategoryFormValues>({
    resolver: createFormResolver(categoryFormSchema),
    defaultValues: {
      name: category?.name ?? '',
      description: category?.description ?? '',
      image: category?.image ?? '',
      isActive: category?.isActive ?? true,
    },
  });

  const rootError = getRootFormError(form.formState.errors as Partial<Record<string, unknown>>);

  const handleOpenChange = (nextOpen: boolean) => {
    if (pending) {
      return;
    }
    if (!nextOpen) {
      createMutation.reset();
      updateMutation.reset();
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = async (values: CategoryFormValues) => {
    form.clearErrors('root.server');
    const description = values.description.trim();
    const image = values.image.trim();

    try {
      if (category !== null) {
        await updateMutation.mutateAsync({
          categoryId: category.id,
          input: {
            name: values.name,
            description: description.length > 0 ? description : null,
            image: image.length > 0 ? image : null,
            isActive: values.isActive,
          },
        });
        toast.success('Category updated', {
          description: `${values.name} has been saved.`,
        });
      } else {
        await createMutation.mutateAsync({
          name: values.name,
          isActive: values.isActive,
          ...(description.length > 0 ? { description } : {}),
          ...(image.length > 0 ? { image } : {}),
        });
        toast.success('Category created', {
          description: `${values.name} is ready to use.`,
        });
      }
      onOpenChange(false);
    } catch (error) {
      applyApiErrorToForm(error, form.setError, {
        fieldMap: {
          name: 'name',
          description: 'description',
          image: 'image',
          isActive: 'isActive',
        },
        setRootWhenFieldsExist: true,
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={!pending}
        className="max-h-[90vh] max-w-xl overflow-y-auto"
        {...(pending
          ? {
              onEscapeKeyDown: (event: KeyboardEvent) => event.preventDefault(),
              onPointerDownOutside: (event: Event) => event.preventDefault(),
              onInteractOutside: (event: Event) => event.preventDefault(),
            }
          : {})}
      >
        <DialogHeader>
          <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
            <FolderTree className="size-5" aria-hidden="true" />
          </span>
          <DialogTitle>{isEdit ? 'Edit category' : 'Add category'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update how this category appears to buyers and sellers across the marketplace.'
              : 'Create a new category that sellers can choose when publishing listings.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} noValidate className="grid gap-4">
            {rootError ? <FormAlert variant="error" message={rootError} /> : null}

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      maxLength={80}
                      placeholder="For example, Electronics"
                      disabled={pending}
                      autoComplete="off"
                    />
                  </FormControl>
                  <FormDescription>
                    Shown in marketplace navigation and listing filters. Must be unique.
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
                  <FormLabel>Description (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={3}
                      maxLength={2000}
                      placeholder="Describe what buyers can find in this category"
                      disabled={pending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="image"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Image URL (optional)</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="url"
                      inputMode="url"
                      maxLength={2048}
                      placeholder="https://example.com/category-image.jpg"
                      disabled={pending}
                    />
                  </FormControl>
                  <FormDescription>
                    Use a direct http(s) link to a square or landscape image.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="rounded-xl border border-border/80 bg-secondary/30 px-3.5 py-3">
                  <div className="flex items-start gap-2.5">
                    <input
                      id="admin-category-active"
                      type="checkbox"
                      checked={field.value}
                      onChange={(event) => field.onChange(event.target.checked)}
                      onBlur={field.onBlur}
                      disabled={pending}
                      className="mt-0.5 size-4 shrink-0 rounded border-border accent-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none disabled:opacity-50"
                    />
                    <div className="grid gap-0.5">
                      <FormLabel htmlFor="admin-category-active" className="font-medium">
                        Category is active
                      </FormLabel>
                      <FormDescription>
                        Inactive categories stay manageable here but are hidden from buyers and
                        sellers.
                      </FormDescription>
                    </div>
                  </div>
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
                    {isEdit ? 'Saving…' : 'Creating…'}
                  </>
                ) : (
                  <>
                    <Save aria-hidden="true" />
                    {isEdit ? 'Save changes' : 'Create category'}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

/** Create/edit category dialog backed by the admin category endpoints. */
export function CategoryFormDialog({ open, onOpenChange, category }: CategoryFormDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <CategoryFormDialogBody
      key={category?.id ?? 'create'}
      open={open}
      category={category}
      onOpenChange={onOpenChange}
    />
  );
}
