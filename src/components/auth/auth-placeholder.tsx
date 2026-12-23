import type { ReactNode } from 'react';
import { FormAlert } from '@/components/shared/form-alert';
import { Card, CardContent } from '@/components/ui/card';

interface AuthPlaceholderProps {
  eyebrow: string;
  title: string;
  description: string;
  noticeTitle: string;
  notice: string;
  children?: ReactNode;
}

/**
 * Shared card for authentication placeholders. Keeps the visual shell ready
 * for the real forms (Phase 2 UI) without shipping non-functional inputs.
 */
export function AuthPlaceholder({
  eyebrow,
  title,
  description,
  noticeTitle,
  notice,
  children,
}: AuthPlaceholderProps) {
  return (
    <div className="grid gap-7">
      <div className="grid gap-2.5">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="font-display text-4xl leading-[1.04] font-semibold tracking-[-0.03em] sm:text-5xl">
          {title}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{description}</p>
      </div>

      <Card className="gap-0 py-6 shadow-soft sm:py-8">
        <CardContent className="grid gap-6 px-5 sm:px-8">
          <FormAlert variant="info" title={noticeTitle} message={notice} />
          {children}
        </CardContent>
      </Card>
    </div>
  );
}
