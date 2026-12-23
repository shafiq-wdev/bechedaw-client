import type { FieldPath, FieldValues, UseFormSetError } from 'react-hook-form';
import { isApiError, type ApiError } from './errors';

export const DEFAULT_FORM_ERROR_MESSAGE =
  'We could not complete that request. Please check your details and try again.';

/**
 * Turn any thrown value into a safe, human-readable message. API errors carry
 * curated messages; network/unknown errors fall back to a generic message so
 * implementation details never leak into the UI.
 */
export function getApiErrorMessage(error: unknown, fallback = DEFAULT_FORM_ERROR_MESSAGE): string {
  if (isApiError(error) && error.message.trim().length > 0) {
    return error.message;
  }
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return fallback;
}

export interface ApplyApiErrorOptions<TFieldValues extends FieldValues> {
  /** Map API field paths (for example `address.city`) to form field names. */
  readonly fieldMap?: Partial<Record<string, FieldPath<TFieldValues>>>;
  /** Fallback root path when no field details are present. Defaults to `root.server`. */
  readonly rootField?: 'root' | `root.${string}`;
  /** Set false to skip the root banner when field-level errors were applied. */
  readonly setRootWhenFieldsExist?: boolean;
}

export interface AppliedApiError<TFieldValues extends FieldValues> {
  readonly rootMessage: string | null;
  readonly fields: readonly FieldPath<TFieldValues>[];
}

/**
 * Apply a server error to a React Hook Form instance using one convention:
 * detail entries map onto matching fields (`server` error type), while the
 * top-level message is exposed at `errors.root.server.message` for `FormAlert`.
 */
export function applyApiErrorToForm<TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>,
  options: ApplyApiErrorOptions<TFieldValues> = {},
): AppliedApiError<TFieldValues> {
  const rootField = options.rootField ?? 'root.server';
  const rootMessage = getApiErrorMessage(error);
  const appliedFields: FieldPath<TFieldValues>[] = [];
  const seen = new Set<string>();

  if (isApiError(error)) {
    for (const detail of error.details ?? []) {
      const mapped = options.fieldMap?.[detail.field];
      const field = (mapped ?? detail.field) as FieldPath<TFieldValues>;
      if (seen.has(field)) {
        continue;
      }
      seen.add(field);
      setError(field, { type: 'server', message: detail.message });
      appliedFields.push(field);
    }
  }

  const hasFieldErrors = appliedFields.length > 0;
  if (!hasFieldErrors || options.setRootWhenFieldsExist === true) {
    setError(rootField, { type: 'server', message: rootMessage });
    return { rootMessage, fields: appliedFields };
  }

  return { rootMessage: null, fields: appliedFields };
}

/** Read the root server/banner message set by `applyApiErrorToForm`. */
export function getRootFormError(errors: Partial<Record<string, unknown>>): string | undefined {
  const root = errors.root as { server?: { message?: string }; message?: string } | undefined;
  return root?.server?.message ?? root?.message;
}

export type { ApiError };
