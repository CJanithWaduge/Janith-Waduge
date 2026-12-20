import type { ReactNode } from "react";

export interface PanelProps {
  children: ReactNode;
  radius?: "card" | "panel";
  padding?: "none" | "sm" | "md" | "lg";
  as?: "div" | "section" | "article";
  className?: string;
}

const radiusClasses = {
  card: "rounded-card",
  panel: "rounded-panel",
} as const;

const paddingClasses = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
} as const;

/** Flat white surface with a single hairline border — no drop shadows. */
export function Panel({
  children,
  radius = "card",
  padding = "md",
  as: Element = "div",
  className = "",
}: PanelProps) {
  return (
    <Element
      className={[
        "border border-border bg-surface",
        radiusClasses[radius],
        paddingClasses[padding],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </Element>
  );
}
