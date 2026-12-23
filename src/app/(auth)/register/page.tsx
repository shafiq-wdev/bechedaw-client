import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthPlaceholder } from '@/components/auth/auth-placeholder';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Register',
  description:
    'Create a Bechedaw.com account as a buyer or seller and join the community marketplace.',
};

interface RegisterPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const params = await searchParams;
  const rawRole = Array.isArray(params.role) ? params.role[0] : params.role;
  const isSeller = rawRole === 'seller';

  return (
    <AuthPlaceholder
      eyebrow={isSeller ? 'Seller registration' : 'Join the community'}
      title={isSeller ? 'Create your seller account' : 'Create your Bechedaw.com account'}
      description={
        isSeller
          ? 'Set up your shop, get reviewed by our team and start listing pre-loved items for the community.'
          : 'Join as a buyer to browse, order and leave reviews — or choose the seller role when you have things to list.'
      }
      noticeTitle="Registration opens soon"
      notice={
        isSeller
          ? 'We are finishing the seller sign-up experience. Applications will be reviewed before listings go live.'
          : 'We are finishing the sign-up experience for buyers and sellers. Please check back shortly to create your account.'
      }
    >
      <div className="grid gap-2 sm:grid-cols-2">
        <Button asChild>
          <Link href="/">Back to home</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/become-a-seller">How selling works</Link>
        </Button>
      </div>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          href="/login"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </p>
    </AuthPlaceholder>
  );
}
