import type { ReactNode } from "react";

export type BadgeVariant =
  | "highlight-name"
  | "mono-meter"
  | "category-tag"
  | "published"
  | "draft"
  | "warning"
  | "slot";

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  /** Render a small status dot before the label. */
  dot?: boolean;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  "highlight-name":
    "rounded-full bg-primary px-4 py-1 font-sans font-semibold text-on-primary",
  "mono-meter":
    "inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 font-mono text-xs uppercase tracking-wider tabular-nums text-text-muted",
  "category-tag":
    "inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-text-muted",
  published:
    "inline-flex items-center gap-2 rounded-full bg-success-bg px-3 py-1 font-mono text-xs text-success-text",
  draft: "inline-flex items-center gap-2 rounded-full bg-warning-bg px-3 py-1 font-mono text-xs text-warning-text",
  warning:
    "inline-flex items-center gap-2 rounded-full bg-warning-bg px-3 py-1 font-mono text-xs text-warning-text",
  slot: "inline-flex items-center gap-2 rounded-full bg-primary-tint px-3 py-1 font-mono text-xs text-primary",
};

const dotClasses: Record<BadgeVariant, string> = {
  "highlight-name": "bg-on-primary",
  "mono-meter": "bg-primary",
  "category-tag": "bg-primary",
  published: "bg-success-text",
  draft: "bg-warning-text",
  warning: "bg-warning-text",
  slot: "bg-primary",
};

export function Badge({
  children,
  variant = "category-tag",
  dot = false,
  className = "",
}: BadgeProps) {
  return (
    <span className={[variantClasses[variant], className].filter(Boolean).join(" ")}>
      {dot && (
        <span
          className={`inline-block h-2 w-2 shrink-0 rounded-full ${dotClasses[variant]}`}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
