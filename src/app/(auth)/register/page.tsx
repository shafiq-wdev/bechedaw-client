import type { Metadata } from 'next';
import { RegisterForm } from '@/features/auth/components/register-form';
import { sanitizeNextPath } from '@/lib/auth/redirects';
import { isRegistrationRole, type RegistrationRole } from '@/types/auth';

export const metadata: Metadata = {
  title: 'Register',
  description:
    'Create a Bechedaw.com account as a buyer or seller and join the community marketplace.',
};

export const dynamic = 'force-dynamic';

interface RegisterPageProps {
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

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const params = await searchParams;
  const nextPath = sanitizeNextPath(readParam(params.next));
  const rawRole = readParam(params.role);
  const initialRole: RegistrationRole | null = isRegistrationRole(rawRole) ? rawRole : null;

  return <RegisterForm nextPath={nextPath} initialRole={initialRole} />;
}
