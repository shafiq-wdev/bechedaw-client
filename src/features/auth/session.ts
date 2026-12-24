export type SessionUserRole = 'admin' | 'user' | 'seller';

export interface SessionUserView {
  readonly id: string;
  readonly name: string | null;
  readonly email: string | null;
  readonly image: string | null;
  readonly role: string | null;
  readonly sellerStatus: string | null;
  readonly isBanned: boolean;
  readonly phone: string | null;
}

function readString(record: Record<string, unknown>, key: string): string | null {
  const value = record[key];
  return typeof value === 'string' && value.length > 0 ? value : null;
}

/**
 * Narrow the BetterAuth session user (typed loosely by the server plugin) to
 * the fields the client UI actually uses, without trusting missing fields.
 */
export function pickSessionUser(value: unknown): SessionUserView | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return null;
  }
  const record = value as Record<string, unknown>;
  const id = readString(record, 'id');
  if (id === null) {
    return null;
  }
  return {
    id,
    name: readString(record, 'name'),
    email: readString(record, 'email'),
    image: readString(record, 'image'),
    role: readString(record, 'role'),
    sellerStatus: readString(record, 'sellerStatus'),
    isBanned: record.isBanned === true,
    phone: readString(record, 'phone'),
  };
}

/** Read a user from either a raw user object or a `{ user }` API response. */
export function pickAuthResultUser(value: unknown): SessionUserView | null {
  const direct = pickSessionUser(value);
  if (direct !== null) {
    return direct;
  }
  if (typeof value === 'object' && value !== null && 'user' in value) {
    return pickSessionUser((value as { user?: unknown }).user);
  }
  return null;
}
