'use client';

import { useRouter } from 'next/navigation';
import { RefreshCw } from 'lucide-react';
import { Button, type ButtonProps } from '@/components/ui/button';

interface RefreshButtonProps extends Omit<ButtonProps, 'onClick'> {
  label?: string;
}

/** Client retry action for server-rendered error states. */
export function RefreshButton({ label = 'Try again', ...props }: RefreshButtonProps) {
  const router = useRouter();
  return (
    <Button type="button" onClick={() => router.refresh()} {...props}>
      <RefreshCw aria-hidden="true" />
      {label}
    </Button>
  );
}
