'use client';

import { createAuthClient } from 'better-auth/react';
import { inferAdditionalFields, jwtClient } from 'better-auth/client/plugins';
import { getPublicEnv } from '@/lib/env';
import type { BechedawAuth } from './auth';

export const authClient = createAuthClient({
  baseURL: getPublicEnv().NEXT_PUBLIC_APP_URL,
  plugins: [jwtClient(), inferAdditionalFields<BechedawAuth>()],
});
