interface AuthErrorLike {
  readonly code?: unknown;
  readonly message?: unknown;
  readonly status?: unknown;
  readonly statusCode?: unknown;
}

function asAuthError(error: unknown): AuthErrorLike {
  if (typeof error === 'object' && error !== null) {
    return error as AuthErrorLike;
  }
  if (typeof error === 'string') {
    return { message: error };
  }
  return {};
}

/**
 * Convert BetterAuth/server auth failures into user-facing copy. Known error
 * codes get explicit friendly messages; other API messages are shown only when
 * short and readable, otherwise the supplied fallback is used.
 */
export function getAuthErrorMessage(error: unknown, fallback: string): string {
  const candidate = asAuthError(error);
  const code = typeof candidate.code === 'string' ? candidate.code.toLowerCase() : '';
  const message = typeof candidate.message === 'string' ? candidate.message.trim() : '';
  const status = typeof candidate.status === 'number' ? candidate.status : undefined;
  const combined = `${code} ${message}`.toLowerCase();

  if (
    code === 'invalid_email_or_password' ||
    combined.includes('invalid email or password') ||
    combined.includes('invalid_email_or_password')
  ) {
    return 'That email and password do not match an account. Please check both and try again.';
  }

  if (combined.includes('already exists') || combined.includes('user_already_exists')) {
    return 'An account with this email already exists. Try logging in instead.';
  }

  if (
    combined.includes('password') &&
    (combined.includes('at least') ||
      combined.includes('uppercase') ||
      combined.includes('lowercase') ||
      combined.includes('too short') ||
      combined.includes('too long') ||
      combined.includes('6-128') ||
      combined.includes('128'))
  ) {
    return (
      message ||
      'Use a password between 6 and 128 characters with at least one uppercase and one lowercase letter.'
    );
  }

  if (code === 'invalid_email' || combined.includes('valid email')) {
    return 'Enter a valid email address.';
  }

  if (code.includes('banned') || combined.includes('banned') || combined.includes('suspended')) {
    return 'This account has been suspended. Please contact support for help.';
  }

  if (
    code.includes('too_many') ||
    combined.includes('too many') ||
    combined.includes('rate limit') ||
    status === 429
  ) {
    return 'Too many attempts. Please wait a moment and try again.';
  }

  if (
    code.includes('network') ||
    combined.includes('failed to fetch') ||
    combined.includes('network')
  ) {
    return 'We could not reach the authentication service. Check your connection and try again.';
  }

  if (message.length > 0 && message.length <= 240) {
    return message;
  }

  return fallback;
}
