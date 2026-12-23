'use client';

import { Toaster as Sonner, type ToasterProps } from 'sonner';

function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      theme="light"
      position="top-right"
      closeButton
      richColors
      toastOptions={{
        classNames: {
          toast:
            'rounded-2xl border border-border bg-card text-card-foreground shadow-lift font-sans',
          title: 'font-semibold text-foreground',
          description: 'text-muted-foreground',
          actionButton: 'rounded-full bg-primary text-primary-foreground font-medium',
          cancelButton: 'rounded-full bg-muted text-muted-foreground font-medium',
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
