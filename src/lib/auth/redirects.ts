import { isUserRole, type SellerStatus, type UserRole } from '@/types/auth';

const AUTH_PATHS = ['/login', '/register'];
const CONTROL_CHARACTER_PATTERN = /[\u0000-\u001f\u007f]/;
const MAX_NEXT_PATH_LENGTH = 2048;

/**
 * Accept only same-origin absolute paths suitable for a post-login redirect.
 * Rejects protocol-relative URLs, backslashes, control characters and the
 * login/register pages themselves to prevent redirect loops and open redirects.
 */
export function sanitizeNextPath(next: string | null | undefined): string | null {
  if (typeof next !== 'string') {
    return null;
  }
  const value = next.trim();
  if (value.length === 0 || value.length > MAX_NEXT_PATH_LENGTH) {
    return null;
  }
  if (!value.startsWith('/') || value.startsWith('//')) {
    return null;
  }
  if (value.includes('\\') || CONTROL_CHARACTER_PATTERN.test(value)) {
    return null;
  }

  let pathname: string;
  try {
    pathname = new URL(value, 'https://bechedaw.invalid').pathname.toLowerCase();
  } catch {
    return null;
  }
  if (AUTH_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))) {
    return null;
  }
  return value;
}

/** Dashboard landing path for a live role. Pending/rejected sellers see their status view there. */
export function getDashboardPath(role: UserRole | string | null | undefined): string {
  if (!isUserRole(role)) {
    return '/unauthorized';
  }
  if (role === 'admin') {
    return '/dashboard/admin';
  }
  if (role === 'seller') {
    return '/dashboard/seller';
  }
  return '/dashboard/user';
}

/** True when a `next` path stays inside the dashboard area a role may access. */
export function isAllowedNextPathForRole(
  path: string,
  role: UserRole | string | null | undefined,
): boolean {
  if (!isUserRole(role)) {
    return false;
  }

  let pathname: string;
  try {
    pathname = new URL(path, 'https://bechedaw.invalid').pathname.toLowerCase();
  } catch {
    return false;
  }

  if (pathname === '/unauthorized') {
    return false;
  }
  if (pathname === '/dashboard' || pathname.startsWith('/dashboard/')) {
    return pathname === `/dashboard/${role}` || pathname.startsWith(`/dashboard/${role}/`);
  }
  return true;
}

/** Prefer a safe `next` path for this role, otherwise fall back to the role dashboard. */
export function getPostLoginRedirectPath(
  role: UserRole | string | null | undefined,
  sellerStatus?: SellerStatus | string | null,
  next?: string | null,
): string {
  const safeNext = sanitizeNextPath(next);
  if (safeNext !== null && isAllowedNextPathForRole(safeNext, role)) {
    return safeNext;
  }
  void sellerStatus;
  return getDashboardPath(role);
}
