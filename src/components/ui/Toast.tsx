import { X } from "lucide-react";

export type ToastVariant = "success" | "info" | "warning" | "error";

export interface ToastProps {
  message: string;
  title?: string;
  variant?: ToastVariant;
  onDismiss?: () => void;
}

const dotClasses: Record<ToastVariant, string> = {
  success: "bg-success-text",
  info: "bg-primary",
  warning: "bg-warning-text",
  error: "bg-danger-text",
};

export function Toast({
  message,
  title,
  variant = "info",
  onDismiss,
}: ToastProps) {
  const isError = variant === "error" || variant === "warning";

  return (
    <div
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      className="fixed right-4 top-4 z-50 flex max-w-sm items-start gap-3 rounded-full border border-border bg-surface px-5 py-3"
    >
      <span
        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dotClasses[variant]}`}
        aria-hidden="true"
      />
      <div className="flex flex-col gap-0.5">
        {title && <p className="text-sm font-medium text-text">{title}</p>}
        <p className="text-sm text-text-muted">{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={onDismiss}
          className="ml-2 text-text-muted transition-colors duration-150 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
