'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { MapPin, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { FormAlert } from '@/components/shared/form-alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { CategoryDto } from '@/types/category';
import { LISTINGS_PAGE_SIZE } from '../api';
import {
  buildListingsHref,
  EMPTY_LISTING_FILTERS,
  LISTING_CONDITION_OPTIONS,
  LISTING_PAGE_SIZE_OPTIONS,
  LISTING_SORT_OPTIONS,
  type ListingFilterIssue,
  type ListingFilters,
} from '../params';
import { formatListingCondition } from '../mappers';
import { cn } from '@/lib/utils/cn';

type FilterDraft = Omit<ListingFilters, 'page'>;

interface ListingsFilterBarProps {
  categories: readonly CategoryDto[];
  filters: ListingFilters;
  issues: readonly ListingFilterIssue[];
  categoriesUnavailable?: boolean;
}

function toDraft(filters: ListingFilters): FilterDraft {
  return {
    q: filters.q,
    category: filters.category,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    condition: filters.condition,
    location: filters.location,
    sort: filters.sort,
    limit: filters.limit,
  };
}

function serializeDraft(draft: FilterDraft): string {
  return [
    draft.q,
    draft.category,
    draft.minPrice,
    draft.maxPrice,
    draft.condition,
    draft.location,
    draft.sort,
    draft.limit,
  ].join('\u001f');
}

const DEBOUNCE_MS = 400;

/**
 * Backend-driven filter bar (BROWSE-02â€“BROWSE-07). Text inputs debounce URL
 * updates, while selects and form submission navigate immediately; all state
 * lives in the URL so the server component can query `GET /listings`.
 */
export function ListingsFilterBar({
  categories,
  filters,
  issues,
  categoriesUnavailable = false,
}: ListingsFilterBarProps) {
  const router = useRouter();
  const propDraft = useMemo<FilterDraft>(() => toDraft(filters), [filters]);
  const propKey = useMemo(() => serializeDraft(propDraft), [propDraft]);

  const [draft, setDraft] = useState<FilterDraft>(propDraft);
  const lastPropKeyRef = useRef(propKey);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (lastPropKeyRef.current === propKey) {
      return;
    }
    lastPropKeyRef.current = propKey;
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setDraft(propDraft);
  }, [propDraft, propKey]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const navigateNow = (nextDraft: FilterDraft) => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setDraft(nextDraft);
    router.replace(buildListingsHref({ ...nextDraft, page: 1 }), { scroll: false });
  };

  const scheduleTextUpdate = (nextDraft: FilterDraft) => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      router.replace(buildListingsHref({ ...nextDraft, page: 1 }), { scroll: false });
    }, DEBOUNCE_MS);
  };

  const updateTextField = (field: 'q' | 'minPrice' | 'maxPrice' | 'location', value: string) => {
    const nextDraft = { ...draft, [field]: value };
    setDraft(nextDraft);
    scheduleTextUpdate(nextDraft);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigateNow(draft);
  };

  const handleClear = () => {
    navigateNow(toDraft({ ...EMPTY_LISTING_FILTERS, page: 1 }));
  };

  const categoryName =
    categories.find((category) => category.id === filters.category)?.name ?? 'Selected category';

  const activeChips: { key: string; label: string; href: string }[] = [];
  if (filters.q.length > 0) {
    activeChips.push({
      key: 'q',
      label: `Search: â€œ${filters.q}â€`,
      href: buildListingsHref({ ...filters, q: '', page: 1 }),
    });
  }
  if (filters.category.length > 0) {
    activeChips.push({
      key: 'category',
      label: categoryName,
      href: buildListingsHref({ ...filters, category: '', page: 1 }),
    });
  }
  if (filters.minPrice.length > 0) {
    activeChips.push({
      key: 'minPrice',
      label: `Min price: ${filters.minPrice}`,
      href: buildListingsHref({ ...filters, minPrice: '', page: 1 }),
    });
  }
  if (filters.maxPrice.length > 0) {
    activeChips.push({
      key: 'maxPrice',
      label: `Max price: ${filters.maxPrice}`,
      href: buildListingsHref({ ...filters, maxPrice: '', page: 1 }),
    });
  }
  if (filters.condition.length > 0) {
    activeChips.push({
      key: 'condition',
      label: `Condition: ${filters.condition ? formatListingCondition(filters.condition) : ''}`,
      href: buildListingsHref({ ...filters, condition: '', page: 1 }),
    });
  }
  if (filters.location.length > 0) {
    activeChips.push({
      key: 'location',
      label: `Location: ${filters.location}`,
      href: buildListingsHref({ ...filters, location: '', page: 1 }),
    });
  }
  if (filters.sort !== 'newest') {
    const sortLabel =
      LISTING_SORT_OPTIONS.find((option) => option.value === filters.sort)?.label ?? 'Custom sort';
    activeChips.push({
      key: 'sort',
      label: `Sort: ${sortLabel}`,
      href: buildListingsHref({ ...filters, sort: 'newest', page: 1 }),
    });
  }
  if (filters.limit !== LISTINGS_PAGE_SIZE) {
    activeChips.push({
      key: 'limit',
      label: `${filters.limit} per page`,
      href: buildListingsHref({ ...filters, limit: LISTINGS_PAGE_SIZE, page: 1 }),
    });
  }

  const hasAnyDraftValue =
    draft.q.trim().length > 0 ||
    draft.category.length > 0 ||
    draft.minPrice.trim().length > 0 ||
    draft.maxPrice.trim().length > 0 ||
    draft.condition.length > 0 ||
    draft.location.trim().length > 0 ||
    draft.sort !== 'newest' ||
    draft.limit !== LISTINGS_PAGE_SIZE;

  return (
    <section
      aria-labelledby="listing-filters-heading"
      className="rounded-2xl border border-border/90 bg-card p-5 shadow-soft sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-primary">
            <SlidersHorizontal className="size-4" aria-hidden="true" />
          </span>
          <h2
            id="listing-filters-heading"
            className="font-display text-2xl leading-tight font-semibold tracking-[-0.02em]"
          >
            Filter listings
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Label
              htmlFor="listings-filter-limit"
              className="text-xs font-medium text-muted-foreground"
            >
              Per page
            </Label>
            <Select
              value={String(draft.limit)}
              onValueChange={(value) => navigateNow({ ...draft, limit: Number(value) })}
            >
              <SelectTrigger id="listings-filter-limit" size="sm" className="w-[8.5rem]">
                <SelectValue placeholder="12 per page" />
              </SelectTrigger>
              <SelectContent>
                {LISTING_PAGE_SIZE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={String(option.value)}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClear}
            disabled={!hasAnyDraftValue && activeChips.length === 0}
          >
            <RotateCcw aria-hidden="true" />
            Clear all
          </Button>
        </div>
      </div>

      {categoriesUnavailable ? (
        <FormAlert
          variant="warning"
          className="mt-4"
          message="Category filters could not be loaded right now. Search, price, condition and location filters are still available."
        />
      ) : null}

      {issues.length > 0 ? (
        <FormAlert
          variant="warning"
          title="Check your filters"
          className="mt-4"
          message={issues.map((issue) => issue.message).join(' ')}
        />
      ) : null}

      <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-12">
          <div className="grid gap-2 xl:col-span-4">
            <Label htmlFor="listings-filter-q">Search</Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="listings-filter-q"
                type="search"
                value={draft.q}
                onChange={(event) => updateTextField('q', event.target.value)}
                maxLength={100}
                placeholder="Title or description"
                autoComplete="off"
                className="pl-10"
              />
            </div>
          </div>

          <div className="grid gap-2 xl:col-span-4">
            <Label htmlFor="listings-filter-category">Category</Label>
            <Select
              value={draft.category.length > 0 ? draft.category : 'all'}
              onValueChange={(value) =>
                navigateNow({ ...draft, category: value === 'all' ? '' : value })
              }
            >
              <SelectTrigger id="listings-filter-category">
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2 xl:col-span-4">
            <Label htmlFor="listings-filter-condition">Condition</Label>
            <Select
              value={draft.condition.length > 0 ? draft.condition : 'all'}
              onValueChange={(value) =>
                navigateNow({
                  ...draft,
                  condition: value === 'all' ? '' : (value as FilterDraft['condition']),
                })
              }
            >
              <SelectTrigger id="listings-filter-condition">
                <SelectValue placeholder="Any condition" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any condition</SelectItem>
                {LISTING_CONDITION_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2 md:grid-cols-2 xl:col-span-5">
            <div className="grid gap-2">
              <Label htmlFor="listings-filter-min-price">Min price</Label>
              <Input
                id="listings-filter-min-price"
                type="text"
                inputMode="decimal"
                value={draft.minPrice}
                onChange={(event) => updateTextField('minPrice', event.target.value)}
                maxLength={24}
                placeholder="0"
                autoComplete="off"
                aria-invalid={issues.some(
                  (issue) => issue.field === 'minPrice' || issue.field === 'range',
                )}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="listings-filter-max-price">Max price</Label>
              <Input
                id="listings-filter-max-price"
                type="text"
                inputMode="decimal"
                value={draft.maxPrice}
                onChange={(event) => updateTextField('maxPrice', event.target.value)}
                maxLength={24}
                placeholder="Any"
                autoComplete="off"
                aria-invalid={issues.some(
                  (issue) => issue.field === 'maxPrice' || issue.field === 'range',
                )}
              />
            </div>
          </div>

          <div className="grid gap-2 xl:col-span-4">
            <Label htmlFor="listings-filter-location">Location</Label>
            <div className="relative">
              <MapPin
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="listings-filter-location"
                type="text"
                value={draft.location}
                onChange={(event) => updateTextField('location', event.target.value)}
                maxLength={100}
                placeholder="City or area"
                autoComplete="off"
                className="pl-10"
              />
            </div>
          </div>

          <div className="grid gap-2 xl:col-span-3">
            <Label htmlFor="listings-filter-sort">Sort by</Label>
            <Select
              value={draft.sort}
              onValueChange={(value) =>
                navigateNow({ ...draft, sort: value as FilterDraft['sort'] })
              }
            >
              <SelectTrigger id="listings-filter-sort">
                <SelectValue placeholder="Newest first" />
              </SelectTrigger>
              <SelectContent>
                {LISTING_SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs leading-relaxed text-muted-foreground">
            Results update from the live marketplace as you refine your search.
          </p>
          <Button type="submit" size="sm">
            <Search aria-hidden="true" />
            Apply filters
          </Button>
        </div>
      </form>

      {activeChips.length > 0 ? (
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
          <span className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Active
          </span>
          {activeChips.map((chip) => (
            <Link
              key={chip.key}
              href={chip.href}
              scroll={false}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/30 hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none',
              )}
            >
              {chip.label}
              <X className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span className="sr-only">Remove filter</span>
            </Link>
          ))}
        </div>
      ) : null}
    </section>
  );
}
