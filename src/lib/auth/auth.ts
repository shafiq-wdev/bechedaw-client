import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { jwt } from 'better-auth/plugins';
import { z } from 'zod';
import { getMongoConnection } from '@/lib/db/mongo-client';
import { getServerEnv } from '@/lib/auth/server-env';
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  addressSchema,
  businessDescriptionSchema,
  businessNameSchema,
  emailSchema,
  nameSchema,
  passwordSchema,
  phoneSchema,
  profileImageSchema,
  registrationRoleSchema,
} from '@/lib/validations/auth';

const SIGN_UP_ALLOWED_KEYS = new Set([
  'name',
  'email',
  'password',
  'image',
  'callbackURL',
  'rememberMe',
  'role',
  'phone',
  'address',
  'businessName',
  'businessDescription',
]);

const UPDATE_USER_ALLOWED_KEYS = new Set([
  'name',
  'image',
  'phone',
  'address',
  'businessName',
  'businessDescription',
]);

const PROTECTED_AUTHZ_FIELDS = [
  'role',
  'sellerStatus',
  'isBanned',
  'wishlist',
  'bannedAt',
  'banReason',
] as const;

const PASSWORD_POLICY_MESSAGE =
  'Password must be 6-128 characters and include at least one uppercase and one lowercase letter.';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validationError(message: string): APIError {
  return APIError.from('BAD_REQUEST', {
    code: 'VALIDATION_ERROR',
    message,
  });
}

function fieldNotAllowedError(field: string): APIError {
  const safeField = field.length > 64 ? `${field.slice(0, 64)}...` : field;
  return APIError.from('BAD_REQUEST', {
    code: 'FIELD_NOT_ALLOWED',
    message: `Field "${safeField}" is not allowed`,
  });
}

function parseWithSchema<TSchema extends z.ZodType>(
  schema: TSchema,
  value: unknown,
  fallbackMessage: string,
): z.output<TSchema> {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw validationError(result.error.issues[0]?.message ?? fallbackMessage);
  }
  return result.data;
}

function normalizeOptionalProfileField(
  field: string,
  value: unknown,
  schema: z.ZodType<string, string>,
): string | null {
  if (value === undefined || value === null) {
    return null;
  }
  if (typeof value !== 'string') {
    throw validationError(`${field} must be a string or null`);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }
  return parseWithSchema(schema, trimmed, `${field} is invalid`);
}

function normalizeSignUpBody(rawBody: unknown): Record<string, unknown> {
  if (!isRecord(rawBody)) {
    throw validationError('Request body must be a JSON object');
  }
  for (const key of Object.keys(rawBody)) {
    if (!SIGN_UP_ALLOWED_KEYS.has(key)) {
      throw fieldNotAllowedError(key);
    }
  }

  const name = parseWithSchema(nameSchema, rawBody.name, 'Name is required');
  const email = parseWithSchema(emailSchema, rawBody.email, 'Email is required');
  const password = parseWithSchema(passwordSchema, rawBody.password, PASSWORD_POLICY_MESSAGE);
  const role =
    rawBody.role === undefined
      ? 'user'
      : parseWithSchema(registrationRoleSchema, rawBody.role, 'Role must be either user or seller');

  const body: Record<string, unknown> = { name, email, password, role };

  const image = normalizeOptionalProfileField('image', rawBody.image, profileImageSchema);
  const phone = normalizeOptionalProfileField('phone', rawBody.phone, phoneSchema);
  const address = normalizeOptionalProfileField('address', rawBody.address, addressSchema);
  const businessName = normalizeOptionalProfileField(
    'businessName',
    rawBody.businessName,
    businessNameSchema,
  );
  const businessDescription = normalizeOptionalProfileField(
    'businessDescription',
    rawBody.businessDescription,
    businessDescriptionSchema,
  );

  if (image !== null) body.image = image;
  if (phone !== null) body.phone = phone;
  if (address !== null) body.address = address;
  if (businessName !== null) body.businessName = businessName;
  if (businessDescription !== null) body.businessDescription = businessDescription;
  if (rawBody.callbackURL !== undefined) body.callbackURL = rawBody.callbackURL;
  if (rawBody.rememberMe !== undefined) body.rememberMe = rawBody.rememberMe;

  return body;
}

function normalizeSignInBody(rawBody: unknown): Record<string, unknown> | undefined {
  if (!isRecord(rawBody) || typeof rawBody.email !== 'string') {
    return undefined;
  }
  return { ...rawBody, email: rawBody.email.trim().toLowerCase() };
}

function normalizeUpdateUserBody(rawBody: unknown): Record<string, unknown> {
  if (!isRecord(rawBody)) {
    throw validationError('Request body must be a JSON object');
  }
  for (const key of Object.keys(rawBody)) {
    if (!UPDATE_USER_ALLOWED_KEYS.has(key)) {
      throw fieldNotAllowedError(key);
    }
  }

  const body: Record<string, unknown> = {};
  if (Object.prototype.hasOwnProperty.call(rawBody, 'name')) {
    body.name = parseWithSchema(nameSchema, rawBody.name, 'Name is required');
  }
  if (Object.prototype.hasOwnProperty.call(rawBody, 'image')) {
    body.image = normalizeOptionalProfileField('image', rawBody.image, profileImageSchema);
  }
  if (Object.prototype.hasOwnProperty.call(rawBody, 'phone')) {
    body.phone = normalizeOptionalProfileField('phone', rawBody.phone, phoneSchema);
  }
  if (Object.prototype.hasOwnProperty.call(rawBody, 'address')) {
    body.address = normalizeOptionalProfileField('address', rawBody.address, addressSchema);
  }
  if (Object.prototype.hasOwnProperty.call(rawBody, 'businessName')) {
    body.businessName = normalizeOptionalProfileField(
      'businessName',
      rawBody.businessName,
      businessNameSchema,
    );
  }
  if (Object.prototype.hasOwnProperty.call(rawBody, 'businessDescription')) {
    body.businessDescription = normalizeOptionalProfileField(
      'businessDescription',
      rawBody.businessDescription,
      businessDescriptionSchema,
    );
  }
  return body;
}

function normalizePasswordBody(rawBody: unknown): Record<string, unknown> {
  if (!isRecord(rawBody)) {
    throw validationError('Request body must be a JSON object');
  }
  const newPassword = parseWithSchema(passwordSchema, rawBody.newPassword, PASSWORD_POLICY_MESSAGE);
  return { ...rawBody, newPassword };
}

function protectedUpdateField(user: Record<string, unknown>): string | undefined {
  return PROTECTED_AUTHZ_FIELDS.find((field) => Object.prototype.hasOwnProperty.call(user, field));
}

/**
 * Replace the request body in place and return it as a hook context update.
 * BetterAuth's hook merger ignores `null` values and cannot delete keys, so
 * clearing optional profile fields or stripping unknown keys requires mutating
 * the shared body object before returning the normalized copy.
 */
function replaceRequestBody(ctx: { body?: unknown }, normalized: Record<string, unknown>) {
  if (isRecord(ctx.body)) {
    for (const key of Object.keys(ctx.body)) {
      delete ctx.body[key];
    }
    Object.assign(ctx.body, normalized);
  }
  return { context: { body: normalized } };
}

/**
 * Create the BetterAuth instance lazily. Awaiting the shared Mongo connection
 * ensures the adapter can run transactions before the first request is served.
 */
export async function createAuthInstance() {
  const env = getServerEnv();
  const { client, db } = await getMongoConnection();
  const googleProviders =
    env.GOOGLE_CLIENT_ID !== undefined && env.GOOGLE_CLIENT_SECRET !== undefined
      ? {
          google: {
            clientId: env.GOOGLE_CLIENT_ID,
            clientSecret: env.GOOGLE_CLIENT_SECRET,
          },
        }
      : undefined;

  return betterAuth({
    appName: 'Bechedaw',
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [env.BETTER_AUTH_URL],
    database: mongodbAdapter(db, { client, usePlural: true }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: PASSWORD_MIN_LENGTH,
      maxPasswordLength: PASSWORD_MAX_LENGTH,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: false },
    },
    user: {
      fields: {
        image: 'profileImage',
      },
      additionalFields: {
        role: {
          type: 'string',
          required: true,
          input: true,
          defaultValue: 'user',
          validator: { input: registrationRoleSchema },
        },
        sellerStatus: {
          type: 'string',
          required: false,
          input: false,
        },
        isBanned: {
          type: 'boolean',
          required: true,
          input: false,
          defaultValue: false,
        },
        wishlist: {
          type: 'string[]',
          required: false,
          input: false,
          returned: false,
        },
        phone: {
          type: 'string',
          required: false,
          input: true,
          validator: { input: phoneSchema.nullable() },
        },
        address: {
          type: 'string',
          required: false,
          input: true,
          validator: { input: addressSchema.nullable() },
        },
        businessName: {
          type: 'string',
          required: false,
          input: true,
          validator: { input: businessNameSchema.nullable() },
        },
        businessDescription: {
          type: 'string',
          required: false,
          input: true,
          validator: { input: businessDescriptionSchema.nullable() },
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            const role = user.role === 'seller' ? 'seller' : 'user';
            return {
              data: {
                ...user,
                role,
                sellerStatus: role === 'seller' ? 'pending' : null,
                isBanned: false,
                wishlist: [],
              },
            };
          },
        },
        update: {
          before: async (user) => {
            const protectedField = protectedUpdateField(user);
            if (protectedField !== undefined) {
              throw fieldNotAllowedError(protectedField);
            }
          },
        },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === '/sign-up/email') {
          return replaceRequestBody(ctx, normalizeSignUpBody(ctx.body));
        }
        if (ctx.path === '/sign-in/email') {
          const body = normalizeSignInBody(ctx.body);
          return body === undefined ? undefined : replaceRequestBody(ctx, body);
        }
        if (ctx.path === '/update-user') {
          return replaceRequestBody(ctx, normalizeUpdateUserBody(ctx.body));
        }
        if (ctx.path === '/change-password' || ctx.path === '/reset-password') {
          return replaceRequestBody(ctx, normalizePasswordBody(ctx.body));
        }
        return undefined;
      }),
    },
    ...(googleProviders !== undefined ? { socialProviders: googleProviders } : {}),
    advanced: {
      useSecureCookies: env.NODE_ENV === 'production',
      crossSubDomainCookies: { enabled: false },
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
      },
    },
    plugins: [
      jwt({
        jwks: {
          keyPairConfig: { alg: 'EdDSA', crv: 'Ed25519' },
        },
        jwt: {
          issuer: env.BETTER_AUTH_URL,
          audience: env.BETTER_AUTH_JWT_AUDIENCE,
          expirationTime: '15m',
          definePayload: () => ({}),
          getSubject: ({ user }) => user.id,
        },
        disableSettingJwtHeader: true,
      }),
    ],
  });
}

export type BechedawAuth = Awaited<ReturnType<typeof createAuthInstance>>;

const globalForAuth = globalThis as typeof globalThis & {
  __bechedawAuthPromise?: Promise<BechedawAuth>;
};

/** Return the singleton BetterAuth instance, retrying after a failed initialization. */
export function getAuth(): Promise<BechedawAuth> {
  if (globalForAuth.__bechedawAuthPromise === undefined) {
    const promise = createAuthInstance();
    globalForAuth.__bechedawAuthPromise = promise;
    void promise.catch(() => {
      if (globalForAuth.__bechedawAuthPromise === promise) {
        globalForAuth.__bechedawAuthPromise = undefined;
      }
    });
  }
  return globalForAuth.__bechedawAuthPromise;
}
