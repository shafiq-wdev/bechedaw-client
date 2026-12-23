import type { Metadata } from 'next';
import Link from 'next/link';
import { LockKeyhole } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusPage } from '@/components/shared/status-page';

export const metadata: Metadata = {
  title: 'Unauthorized',
  description: 'Your account does not have permission to view this page.',
};

export default function UnauthorizedPage() {
  return (
    <StatusPage
      code="403"
      icon={LockKeyhole}
      title="You don't have a key to this room."
      description="Your account does not have permission to view this page. If you believe this is a mistake, contact the platform administrator and we'll take a look."
      actions={
        <>
          <Button asChild>
            <Link href="/">Return home</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/contact">Contact support</Link>
          </Button>
        </>
      }
    />
  );
}
