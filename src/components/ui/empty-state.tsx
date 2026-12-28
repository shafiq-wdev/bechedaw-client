import { Search, FolderDownload, ShoppingCart, TrendUp, Users, Calendar, Shield, CheckCircle, Image } from 'lucide-react';

interface EmptyStateProps {
 icon?: React.ComponentType<'svg'>;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'outline';
  };
  showIcon?: boolean;
}

export function EmptyState({
  icon: Icon,
  title,
  description = '',
  action,
  showIcon = true,
}: EmptyStateProps) {
  return (
    <div className="text-center py-12 col-span-full">
      {showIcon && Icon && <Icon className="w-12 h-12 mx-auto mb-4 opacity-50" />}
      <h3 className="text-lg font-medium text-foreground mb-1">{title}</h3>
      <p className="text-muted-foreground mb-4 line-clamp-2">{description}</p>

      {action && (
        <div className="mt-4">
          <button
            onClick={action.onClick}
            className`
              rounded-md px-3 py-1.5 text-sm font-medium
              ${action.variant === 'primary' ? 'bg-primary text-primary-foreground' : 'border border-border hover:bg-accent'}
            >
              {action.label}
            </button>
        </div>
      )}
    </div>
  );
}