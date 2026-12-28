import { XCircle, CheckCircle } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  showIcon?: 'warning' | 'success';
}

export function ConfirmationModal({
  isOpen,
  onClose,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  onConfirm,
  showIcon = 'warning',
}: ConfirmationModalProps) {
  const icons = {
    warning: <XCircle className="w-6 h-6 text-destructive" />,
    success: <CheckCircle className="w-6 h-6 text-success" />,
  };

  if (!isOpen) return null;

  return (
    <div
      className`
        fixed inset-0 z-50 flex items-center justify-center p-4
        backdrop-blur-sm bg-black/40
      `
    >
      <div
        className`
          bg-background rounded-xl p-6 w-full max-w-md
          shadow-2d transition-all transform scale-95 data-[state=open]:scale-100
        `
      >
        <div className="flex items-start justify-between mb-4">
          {showIcon && <icons[showIcon] className="w-6 h-6 text-error" />}
          <h3 className="text-xl font-semibold text-foreground">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 hover:bg-gray-100 transition-colors"
            aria-label="Close modal"
          >
            <XCircle className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2">{message}</p>

        <div className="flex gap-3 pt-4 justify-end">
          <button
            onClick={onClose}
            className`
              rounded-md px-3 py-1.5 text-sm font-medium
              text-muted-foreground hover:bg-gray-50 transition-colors
            >
              {cancelLabel}
            </button>
          <button
            onClick={onConfirm}
            className`
              rounded-md px-3 py-1.5 text-sm font-medium
              bg-destructive text-destructive-foreground hover:bg-destructive/90
            >
              {confirmLabel}
            </button>
        </div>
      </div>
    </div>
  );
}