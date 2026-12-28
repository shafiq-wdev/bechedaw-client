'use client';

import { useState } from 'react';
import { FolderTree, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { InlineError } from '@/components/shared/inline-error';
import { ThumbnailImage } from '@/components/shared/thumbnail-image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { DashboardPageHeader } from '@/features/dashboard/components/dashboard-page-header';
import { cn } from '@/lib/utils/cn';
import { formatDate } from '@/lib/utils/format';
import type { CategoryDto } from '@/types/category';
import { useAdminCategories, useDeleteAdminCategory } from '../hooks';
import { ActionDialog } from './action-dialog';
import { CategoryFormDialog } from './category-form-dialog';

type StatusFilter = 'all' | 'active' | 'inactive';

const STATUS_FILTER_OPTIONS: readonly { readonly value: StatusFilter; readonly label: string }[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

function CategoriesTableSkeleton() {
  return (
    <div className="grid gap-3" aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 rounded-2xl border border-border/80 bg-card p-4"
        >
          <Skeleton className="size-12 rounded-xl" />
          <div className="grid flex-1 gap-2">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-1/4" />
          </div>
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>
      ))}
    </div>
  );
}

function CategoryStatusBadge({ isActive }: { readonly isActive: boolean }) {
  return (
    <Badge variant={isActive ? 'success' : 'muted'}>{isActive ? 'Active' : 'Inactive'}</Badge>
  );
}

/** Admin category management: create, edit, toggle visibility and delete unused categories. */
export function AdminCategoriesView() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryDto | null>(null);
  const [pendingDelete, setPendingDelete] = useState<CategoryDto | null>(null);

  const categoriesQuery = useAdminCategories();
  const deleteMutation = useDeleteAdminCategory();

  const categories = categoriesQuery.data ?? [];
  const normalizedSearch = search.trim().toLowerCase();
  const hasActiveFilters = statusFilter !== 'all' || normalizedSearch.length > 0;

  const filteredCategories = categories.filter((category) => {
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' ? category.isActive : !category.isActive);
    const matchesSearch =
      normalizedSearch.length === 0 ||
      category.name.toLowerCase().includes(normalizedSearch) ||
      (category.description ?? '').toLowerCase().includes(normalizedSearch);
    return matchesStatus && matchesSearch;
  });

  const activeCount = categories.filter((category) => category.isActive).length;
  const inactiveCount = categories.length - activeCount;

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
  };

  const openCreate = () => {
    setEditingCategory(null);
    setFormOpen(true);
  };

  const openEdit = (category: CategoryDto) => {
    setEditingCategory(category);
    setFormOpen(true);
  };

  const handleFormOpenChange = (open: boolean) => {
    setFormOpen(open);
    if (!open) {
      setEditingCategory(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (pendingDelete === null) {
      return;
    }
    await deleteMutation.mutateAsync(pendingDelete.id);
    toast.success('Category deleted', {
      description: `${pendingDelete.name} has been removed from the marketplace.`,
    });
  };

  return (
    <div className="grid gap-6">
      <DashboardPageHeader
        eyebrow="Administration"
        title="Manage Categories"
        description="Curate the category list that organises marketplace listings. Inactive categories are hidden from buyers and sellers."
        actions={
          <Button type="button" onClick={openCreate}>
            <Plus aria-hidden="true" />
            Add category
          </Button>
        }
      />

      <Card className="gap-4 p-4 shadow-soft sm:p-5">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_13rem_auto] sm:items-end">
          <div className="grid gap-2">
            <Label htmlFor="admin-categories-search">Search categories</Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="admin-categories-search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                maxLength={100}
                placeholder="Search by name or description"
                className="pl-10"
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="admin-categories-status-filter">Status</Label>
            <Select
              value={statusFilter}
              onValueChange={(value) => setStatusFilter(value as StatusFilter)}
            >
              <SelectTrigger id="admin-categories-status-filter">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_FILTER_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {hasActiveFilters ? (
            <Button
              type="button"
              variant="outline"
              onClick={clearFilters}
              className="w-full sm:w-auto"
            >
              <X aria-hidden="true" />
              Clear filters
            </Button>
          ) : null}
        </div>

        <p className="text-xs text-muted-foreground">
          {categories.length === 0
            ? 'No categories have been created yet.'
            : `${categories.length} ${
                categories.length === 1 ? 'category' : 'categories'
              } · ${activeCount} active · ${inactiveCount} inactive`}
        </p>
      </Card>

      {categoriesQuery.isPending ? (
        <CategoriesTableSkeleton />
      ) : categoriesQuery.isError && categoriesQuery.data === undefined ? (
        <ErrorState
          title="Categories could not be loaded"
          description="We could not load categories right now. Please try again in a moment."
          error={categoriesQuery.error}
          onRetry={() => void categoriesQuery.refetch()}
          retryLabel="Reload categories"
        />
      ) : categoriesQuery.data !== undefined ? (
        <div className="grid gap-4">
          {categoriesQuery.isError ? (
            <InlineError
              title="Categories could not be refreshed"
              error={categoriesQuery.error}
              onRetry={() => void categoriesQuery.refetch()}
            />
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <p>
              {categories.length === 0
                ? 'No categories yet'
                : hasActiveFilters
                  ? `Showing ${filteredCategories.length} of ${categories.length} ${
                      categories.length === 1 ? 'category' : 'categories'
                    }`
                  : `${categories.length} ${categories.length === 1 ? 'category' : 'categories'}`}
            </p>
            {categoriesQuery.isFetching ? <span>Updating…</span> : null}
          </div>

          {categories.length === 0 ? (
            <EmptyState
              icon={FolderTree}
              title="No categories yet"
              description="Create your first category so sellers can publish listings into the right part of the marketplace."
              action={
                <Button type="button" onClick={openCreate}>
                  <Plus aria-hidden="true" />
                  Add category
                </Button>
              }
              className="bg-card/70"
            />
          ) : filteredCategories.length === 0 ? (
            <EmptyState
              icon={FolderTree}
              title="No categories match these filters"
              description="Try a different search or status, or clear the filters to see every category."
              action={
                <Button type="button" variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
              className="bg-card/70"
            />
          ) : (
            <>
              <div
                className={cn(
                  'hidden overflow-hidden rounded-2xl border border-border/90 bg-card shadow-soft transition-opacity md:block',
                  categoriesQuery.isFetching && 'opacity-65',
                )}
                aria-busy={categoriesQuery.isFetching}
              >
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Listings</TableHead>
                      <TableHead>Updated</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCategories.map((category) => (
                      <TableRow key={category.id}>
                        <TableCell className="min-w-64">
                          <div className="flex items-start gap-3">
                            <ThumbnailImage
                              src={category.image}
                              alt={category.name}
                              className="size-12 rounded-xl"
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold">{category.name}</p>
                              <p className="mt-0.5 line-clamp-2 max-w-md text-xs leading-relaxed text-muted-foreground">
                                {category.description ?? 'No description provided.'}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <CategoryStatusBadge isActive={category.isActive} />
                        </TableCell>
                        <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                          {category.listingCount.toLocaleString('en-US')}
                        </TableCell>
                        <TableCell className="text-xs whitespace-nowrap text-muted-foreground">
                          {formatDate(category.updatedAt)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => openEdit(category)}
                            >
                              <Pencil aria-hidden="true" />
                              Edit
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              className="text-destructive hover:bg-destructive/8 hover:text-destructive"
                              aria-label={`Delete ${category.name}`}
                              onClick={() => setPendingDelete(category)}
                            >
                              <Trash2 aria-hidden="true" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div
                className={cn(
                  'grid gap-3 transition-opacity md:hidden',
                  categoriesQuery.isFetching && 'opacity-65',
                )}
                aria-busy={categoriesQuery.isFetching}
              >
                {filteredCategories.map((category) => (
                  <article
                    key={category.id}
                    className="rounded-2xl border border-border/90 bg-card p-4 shadow-soft"
                  >
                    <div className="flex items-start gap-3">
                      <ThumbnailImage
                        src={category.image}
                        alt={category.name}
                        className="size-14 rounded-xl"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-display text-lg leading-snug font-semibold">
                            {category.name}
                          </p>
                          <CategoryStatusBadge isActive={category.isActive} />
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {category.description ?? 'No description provided.'}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-xs text-muted-foreground">
                      {category.listingCount.toLocaleString('en-US')}{' '}
                      {category.listingCount === 1 ? 'listing' : 'listings'} · Updated{' '}
                      {formatDate(category.updatedAt)}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openEdit(category)}
                      >
                        <Pencil aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="ml-auto text-destructive hover:bg-destructive/8 hover:text-destructive"
                        onClick={() => setPendingDelete(category)}
                      >
                        <Trash2 aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      ) : null}

      <CategoryFormDialog
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        category={editingCategory}
      />

      <ActionDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingDelete(null);
            deleteMutation.reset();
          }
        }}
        title={pendingDelete ? `Delete “${pendingDelete.name}”?` : ''}
        description={
          pendingDelete
            ? pendingDelete.listingCount > 0
              ? `This category has ${pendingDelete.listingCount} ${
                  pendingDelete.listingCount === 1 ? 'listing' : 'listings'
                } attached and cannot be deleted until those listings are moved or removed.`
              : 'The category will be permanently removed from the marketplace. This cannot be undone.'
            : ''
        }
        confirmLabel="Delete category"
        pendingLabel="Deleting…"
        variant="destructive"
        icon={Trash2}
        onConfirm={handleConfirmDelete}
        errorFallback="We could not delete this category right now. Please try again."
      />
    </div>
  );
}
