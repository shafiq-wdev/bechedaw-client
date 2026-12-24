import type { Metadata } from 'next';
import { LoginForm } from '@/features/auth/components/login-form';
import { sanitizeNextPath } from '@/lib/auth/redirects';

export const metadata: Metadata = {
  title: 'Log in',
  description: 'Log in to your Bechedaw.com account to manage orders, listings and profile.',
};

export const dynamic = 'force-dynamic';

interface LoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function readParam(value: string | string[] | undefined): string | null {
  if (typeof value === 'string') {
    return value;
  }
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }
  return null;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath = sanitizeNextPath(readParam(params.next));

  return <LoginForm nextPath={nextPath} />;
}
