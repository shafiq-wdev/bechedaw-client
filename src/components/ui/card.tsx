import { ExternalLink } from 'lucide-react';

interface CardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
  footer?: React.ReactNode;
  action?: {
    label: string;
    href: string;
    newWindow?: boolean;
    onClick?: () => void;
  };
}

export interface CardBodyProps {
  children: React.ReactNode;
}

export interface CardHeaderProps {
  title: string;
  children?: React.ReactNode;
}

export interface CardTitleProps {
  children: React.ReactNode;
}

export interface CardContentProps {
  children: React.ReactNode;
}

export function Card({
  title,
  children,
  className,
  footer,
  action,
}: CardProps) {
  const cardClassName = [
    'rounded-xl',
    'bg-background',
    'border',
    'border-border',
    'shadow-sm',
    'transition-all',
    'hover:shadow-md',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cardClassName}>
      <div className="p-5">
        {title && (
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-lg font-semibold text-foreground">{title}</h3>
          </div>
        )}
        <CardContent>{children}</CardContent>
      </div>
    </div>
  );
}

export function CardHeader({ title, children }: CardHeaderProps) {
  return (
    <div className="flex justify-between items-start mb-4">
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      {children && <>{children}</>}
    </div>
  );
}

export function CardTitle({ children }: CardTitleProps) {
  return <h3 className="text-lg font-semibold text-foreground">{children}</h3>;
}

export function CardContent({ children }: CardContentProps) {
  return <div className="prose max-w-none">{children}</div>;
}