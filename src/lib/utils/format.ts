const DEFAULT_CURRENCY = 'BDT';
const DEFAULT_LOCALE = 'en-BD';

/** Format a numeric amount using the marketplace currency (BDT by default). */
export function formatCurrency(
  amount: number,
  currency: string = DEFAULT_CURRENCY,
  locale: string = DEFAULT_LOCALE,
): string {
  if (!Number.isFinite(amount)) {
    return '—';
  }
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString(locale)}`;
  }
}

/** Format an integer with compact notation (for example `1.2K`). */
export function formatCompactNumber(value: number, locale: string = 'en-US'): string {
  if (!Number.isFinite(value)) {
    return '—';
  }
  return new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(
    value,
  );
}

/** Format a date in a fixed, locale-stable style. Invalid dates return `—`. */
export function formatDate(
  value: string | number | Date | null | undefined,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' },
  locale: string = 'en-US',
): string {
  if (value === null || value === undefined) {
    return '—';
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat(locale, options).format(date);
}

/** Format a date-time value with a short date and time. */
export function formatDateTime(
  value: string | number | Date | null | undefined,
  locale: string = 'en-US',
): string {
  return formatDate(
    value,
    { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' },
    locale,
  );
}

/** Relative time for recent timestamps; older values fall back to a short date. */
export function formatRelativeTime(
  value: string | number | Date | null | undefined,
  now: Date = new Date(),
): string {
  if (value === null || value === undefined) {
    return '—';
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  const diffMs = date.getTime() - now.getTime();
  const absoluteMs = Math.abs(diffMs);
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (absoluteMs < minute) {
    return 'Just now';
  }
  if (absoluteMs < hour) {
    const minutes = Math.round(absoluteMs / minute);
    return diffMs < 0 ? `${minutes}m ago` : `in ${minutes}m`;
  }
  if (absoluteMs < day) {
    const hours = Math.round(absoluteMs / hour);
    return diffMs < 0 ? `${hours}h ago` : `in ${hours}h`;
  }
  if (absoluteMs < 7 * day) {
    const days = Math.round(absoluteMs / day);
    return diffMs < 0 ? `${days}d ago` : `in ${days}d`;
  }
  return formatDate(date);
}

/** Initials for avatar fallbacks (first + last word, maximum two characters). */
export function getInitials(name: string | null | undefined): string {
  const trimmed = name?.trim() ?? '';
  if (trimmed.length === 0) {
    return '?';
  }
  const parts = trimmed.split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return `${first}${last}`.toUpperCase();
}

/** Truncate long text at a word boundary where possible. */
export function truncateText(value: string, maxLength: number): string {
  if (maxLength <= 0 || value.length <= maxLength) {
    return value;
  }
  const slice = value.slice(0, Math.max(0, maxLength - 1));
  const lastSpace = slice.lastIndexOf(' ');
  const base = lastSpace > maxLength * 0.6 ? slice.slice(0, lastSpace) : slice;
  return `${base.trimEnd()}…`;
}
