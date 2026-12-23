import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { StatusPage } from '@/components/shared/status-page';

export default function NotFound() {
  return (
    <StatusPage
      code="404"
      title="This page has moved on."
      description="The page you were looking for does not exist, was renamed, or has found a new home. Let's get you back to something good."
      actions={
        <>
          <Button asChild>
            <Link href="/">Back to home</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/listings">Explore listings</Link>
          </Button>
        </>
      }
    />
  );
}
