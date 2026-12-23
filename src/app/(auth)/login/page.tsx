import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthPlaceholder } from '@/components/auth/auth-placeholder';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Log in',
  description: 'Log in to your Bechedaw.com account to manage orders, listings and profile.',
};

export default function LoginPage() {
  return (
    <AuthPlaceholder
      eyebrow="Welcome back"
      title="Log in to Bechedaw.com"
      description="Pick up where you left off with your orders, profile and seller dashboard."
      noticeTitle="Sign-in opens soon"
      notice="We are putting the finishing touches on account access. Please check back shortly — your orders, reviews and listings will be waiting here."
    >
      <div className="grid gap-2 sm:grid-cols-2">
        <Button asChild>
          <Link href="/">Back to home</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/listings">Browse listings</Link>
        </Button>
      </div>
      <p className="text-center text-sm text-muted-foreground">
        New to Bechedaw?{' '}
        <Link
          href="/register"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthPlaceholder>
  );
}
