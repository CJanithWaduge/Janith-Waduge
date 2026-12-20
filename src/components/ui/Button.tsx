"use client";

import Link from "next/link";
import type { ReactNode } from "react";

export type ButtonVariant =
  | "primary-pill"
  | "outline-pill"
  | "ghost"
  | "icon-circle";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps {
  children?: ReactNode;
  /** Internal route (next/link) or absolute URL (plain <a>). */
  href?: string;
  /** Force new-tab + noopener/noreferrer. Auto-detected for http(s) URLs. */
  external?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Append a trailing → arrow. */
  showArrow?: boolean;
  isLoading?: boolean;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
  ariaExpanded?: boolean;
  ariaControls?: string;
  fullWidth?: boolean;
}

const base =
  "inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-50";

const variantClasses: Record<ButtonVariant, string> = {
  "primary-pill": "rounded-full bg-primary text-on-primary hover:bg-primary-hover",
  "outline-pill":
    "rounded-full border border-border bg-surface text-text hover:border-primary hover:bg-primary-tint hover:text-primary",
  ghost: "text-text-muted hover:bg-primary-tint hover:text-primary",
  "icon-circle":
    "rounded-full bg-primary-tint text-primary hover:bg-primary hover:text-on-primary",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

const iconSizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 w-9",
  md: "h-10 w-10",
  lg: "h-12 w-12",
};

export function Button({
  children,
  href,
  external,
  variant = "primary-pill",
  size = "md",
  showArrow = false,
  isLoading = false,
  disabled = false,
  type = "button",
  onClick,
  className = "",
  ariaLabel,
  ariaExpanded,
  ariaControls,
  fullWidth = false,
}: ButtonProps) {
  const classes = [
    base,
    variantClasses[variant],
    variant === "icon-circle" ? iconSizeClasses[size] : sizeClasses[size],
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {isLoading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
      {showArrow && !isLoading && <span aria-hidden="true">→</span>}
    </>
  );

  if (href) {
    const isExternal = external ?? /^https?:\/\//.test(href);
    if (isExternal) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={classes}
          aria-label={ariaLabel}
          aria-expanded={ariaExpanded}
          aria-controls={ariaControls}
          onClick={onClick}
        >
          {content}
        </a>
      );
    }
    return (
      <Link
        href={href}
        className={classes}
        aria-label={ariaLabel}
        aria-expanded={ariaExpanded}
        aria-controls={ariaControls}
        onClick={onClick}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={classes}
      aria-label={ariaLabel}
      aria-expanded={ariaExpanded}
      aria-controls={ariaControls}
      onClick={onClick}
    >
      {content}
    </button>
  );
}
