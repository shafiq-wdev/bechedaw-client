import { isApiError } from '@/lib/api/errors';

/**
 * Use curated API messages for failed section fetches; never surface internal
 * errors (for example invalid environment configuration) in the UI.
 */
export function sectionErrorMessage(error: unknown, fallback: string): string {
  if (isApiError(error) && error.message.trim().length > 0) {
    return error.message;
  }
  return fallback;
}
