import type { ReactNode } from "react";
import { Panel } from "./Panel";

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <Panel
      padding="lg"
      className={`flex flex-col items-center gap-4 text-center ${className}`}
    >
      {icon && (
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-tint text-primary">
          {icon}
        </span>
      )}
      <h3 className="text-lg font-semibold text-text">{title}</h3>
      {description && (
        <p className="max-w-md text-sm leading-relaxed text-text-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </Panel>
  );
}
