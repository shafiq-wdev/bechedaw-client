'use client';

import { useState } from 'react';
import { Download, LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button, type ButtonProps } from '@/components/ui/button';
import { getApiErrorMessage } from '@/lib/api/form-errors';
import { downloadOrderReceipt } from '../api';

interface DownloadReceiptButtonProps {
  readonly orderId: string;
  readonly label?: string;
  readonly variant?: ButtonProps['variant'];
  readonly size?: ButtonProps['size'];
  readonly className?: string;
}

/** Download an order receipt (paid orders) with loading and error feedback. */
export function DownloadReceiptButton({
  orderId,
  label = 'Download receipt',
  variant = 'outline',
  size = 'sm',
  className,
}: DownloadReceiptButtonProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    if (isDownloading) {
      return;
    }
    setIsDownloading(true);
    try {
      const filename = await downloadOrderReceipt(orderId);
      toast.success('Receipt downloaded', {
        description: `${filename} was saved to your device.`,
      });
    } catch (error) {
      toast.error('Receipt could not be downloaded', {
        description: getApiErrorMessage(
          error,
          'We could not download this receipt right now. Please try again.',
        ),
      });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      onClick={() => void handleDownload()}
      disabled={isDownloading}
      aria-busy={isDownloading}
    >
      {isDownloading ? (
        <>
          <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
          Preparing…
        </>
      ) : (
        <>
          <Download aria-hidden="true" />
          {label}
        </>
      )}
    </Button>
  );
}
