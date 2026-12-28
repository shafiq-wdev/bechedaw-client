import { LISTINGS_PAGE_SIZE, type ListingSortOption } from './api';
import type { ListingCondition } from '@/types/listing';

export const LISTING_CONDITION_OPTIONS: readonly {
  readonly value: ListingCondition;
  readonly label: string;
}[] = [
  { value: 'new', label: 'New' },
  { value: 'like-new', label: 'Like new' },
  { value: 'used', label: 'Used' },
  { value: 'refurbished', label: 'Refurbished' },
];

export const LISTING_SORT_OPTIONS: readonly {
  readonly value: ListingSortOption;
  readonly label: string;
}[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'popular', label: 'Most popular' },
];

export const LISTING_PAGE_SIZE_OPTIONS: readonly {
  readonly value: number;
  readonly label: string;
}[] = [
  { value: 12, label: '12 per page' },
  { value: 24, label: '24 per page' },
  { value: 48, label: '48 per page' },
];

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;
const PRICE_PATTERN = /^\d+(?:\.\d+)?$/;
const MAX_QUERY_TEXT_LENGTH = 100;

export interface ListingFilters {
  readonly q: string;
  readonly category: string;
  readonly minPrice: string;
  readonly maxPrice: string;
  readonly condition: ListingCondition | '';
  readonly location: string;
  readonly sort: ListingSortOption;
  readonly limit: number;
  readonly page: number;
}

export interface ListingFilterIssue {
  readonly field: 'category' | 'condition' | 'minPrice' | 'maxPrice' | 'range';
  readonly message: string;
}

export interface ParsedListingSearch {
  readonly filters: ListingFilters;
  readonly issues: readonly ListingFilterIssue[];
  readonly valid: boolean;
  readonly activeFilterCount: number;
  readonly hasActiveFilters: boolean;
}

export const EMPTY_LISTING_FILTERS: ListingFilters = {
  q: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  condition: '',
  location: '',
  sort: 'newest',
  limit: LISTINGS_PAGE_SIZE,
  page: 1,
};

function firstValue(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === 'string' ? raw : '';
}

function parseCondition(value: string): {
  readonly value: ListingCondition | '';
  readonly valid: boolean;
} {
  if (value.length === 0) {
    return { value: '', valid: true };
  }
  const match = LISTING_CONDITION_OPTIONS.find((option) => option.value === value);
  return match === undefined ? { value: '', valid: false } : { value: match.value, valid: true };
}

function parseSort(value: string): ListingSortOption {
  const match = LISTING_SORT_OPTIONS.find((option) => option.value === value);
  return match?.value ?? 'newest';
}

function parsePage(value: string): number {
  if (!/^\d+$/.test(value)) {
    return 1;
  }
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : 1;
}

function parsePageSize(value: string): number {
  const parsed = Number(value);
  const match = LISTING_PAGE_SIZE_OPTIONS.find((option) => option.value === parsed);
  return match?.value ?? LISTINGS_PAGE_SIZE;
}

function parsePrice(value: string): { readonly raw: string; readonly valid: boolean } {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return { raw: '', valid: true };
  }
  if (!PRICE_PATTERN.test(trimmed)) {
    return { raw: trimmed.slice(0, 24), valid: false };
  }
  const numeric = Number(trimmed);
  if (!Number.isFinite(numeric) || numeric < 0) {
    return { raw: trimmed.slice(0, 24), valid: false };
  }
  return { raw: trimmed, valid: true };
}

/**
 * Parse URL search params into backend-ready listing filters and a small set
 * of client-side-shape issues (invalid numbers or an inverted price range).
 * Backend validation remains authoritative for every request.
 */
export function parseListingSearchParams(
  params: Record<string, string | string[] | undefined>,
): ParsedListingSearch {
  const issues: ListingFilterIssue[] = [];

  const q = firstValue(params.q).trim().slice(0, MAX_QUERY_TEXT_LENGTH);
  const rawCategory = firstValue(params.category).trim();
  let category = '';
  if (rawCategory.length > 0) {
    if (OBJECT_ID_PATTERN.test(rawCategory)) {
      category = rawCategory;
    } else {
      issues.push({ field: 'category', message: 'The selected category is not valid.' });
    }
  }

  const rawCondition = firstValue(params.condition).trim();
  const conditionResult = parseCondition(rawCondition);
  if (!conditionResult.valid) {
    issues.push({ field: 'condition', message: 'The selected condition is not valid.' });
  }

  const minPriceResult = parsePrice(firstValue(params.minPrice));
  if (!minPriceResult.valid) {
    issues.push({
      field: 'minPrice',
      message: 'Minimum price must be a non-negative number.',
    });
  }
  const maxPriceResult = parsePrice(firstValue(params.maxPrice));
  if (!maxPriceResult.valid) {
    issues.push({
      field: 'maxPrice',
      message: 'Maximum price must be a non-negative number.',
    });
  }
  if (
    minPriceResult.valid &&
    maxPriceResult.valid &&
    minPriceResult.raw.length > 0 &&
    maxPriceResult.raw.length > 0 &&
    Number(minPriceResult.raw) > Number(maxPriceResult.raw)
  ) {
    issues.push({
      field: 'range',
      message: 'Minimum price cannot be greater than maximum price.',
    });
  }

  const location = firstValue(params.location).trim().slice(0, MAX_QUERY_TEXT_LENGTH);
  const sort = parseSort(firstValue(params.sort).trim());
  const limit = parsePageSize(firstValue(params.limit).trim());
  const page = parsePage(firstValue(params.page).trim());

  const filters: ListingFilters = {
    q,
    category,
    minPrice: minPriceResult.raw,
    maxPrice: maxPriceResult.raw,
    condition: conditionResult.value,
    location,
    sort,
    limit,
    page,
  };

  const activeFilterCount = [
    filters.q.length > 0,
    filters.category.length > 0,
    filters.minPrice.length > 0,
    filters.maxPrice.length > 0,
    filters.condition.length > 0,
    filters.location.length > 0,
  ].filter(Boolean).length;

  return {
    filters,
    issues,
    valid: issues.length === 0,
    activeFilterCount,
    hasActiveFilters: activeFilterCount > 0 || filters.sort !== 'newest',
  };
}

/** Serialize browse state back into the canonical `/listings` URL. */
export function buildListingsHref(filters: Partial<ListingFilters> = {}): string {
  const params = new URLSearchParams();

  const q = filters.q?.trim() ?? '';
  if (q.length > 0) {
    params.set('q', q.slice(0, MAX_QUERY_TEXT_LENGTH));
  }
  if (filters.category !== undefined && filters.category.trim().length > 0) {
    params.set('category', filters.category.trim());
  }
  const minPrice = filters.minPrice?.trim() ?? '';
  if (minPrice.length > 0) {
    params.set('minPrice', minPrice);
  }
  const maxPrice = filters.maxPrice?.trim() ?? '';
  if (maxPrice.length > 0) {
    params.set('maxPrice', maxPrice);
  }
  if (filters.condition !== undefined && filters.condition.length > 0) {
    params.set('condition', filters.condition);
  }
  const location = filters.location?.trim() ?? '';
  if (location.length > 0) {
    params.set('location', location.slice(0, MAX_QUERY_TEXT_LENGTH));
  }
  if (filters.sort !== undefined && filters.sort !== 'newest') {
    params.set('sort', filters.sort);
  }
  if (filters.limit !== undefined && filters.limit !== LISTINGS_PAGE_SIZE) {
    params.set('limit', String(filters.limit));
  }
  if (filters.page !== undefined && filters.page > 1) {
    params.set('page', String(filters.page));
  }

  const query = params.toString();
  return query.length > 0 ? `/listings?${query}` : '/listings';
}

/** Map parsed filters to the backend query for `GET /listings`. */
export function toPublicListingsQuery(filters: ListingFilters) {
  return {
    q: filters.q.length > 0 ? filters.q : undefined,
    category: filters.category.length > 0 ? filters.category : undefined,
    minPrice: filters.minPrice.length > 0 ? Number(filters.minPrice) : undefined,
    maxPrice: filters.maxPrice.length > 0 ? Number(filters.maxPrice) : undefined,
    condition: filters.condition.length > 0 ? filters.condition : undefined,
    location: filters.location.length > 0 ? filters.location : undefined,
    sort: filters.sort,
    page: filters.page,
    limit: filters.limit,
  } as const;
}
