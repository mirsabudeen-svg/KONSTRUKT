"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-[var(--accent-intelligence)] text-[var(--text-inverse)] border-[var(--accent-intelligence)] hover:bg-[var(--accent-intelligence-hover)] hover:border-[var(--accent-intelligence-hover)] shadow-[var(--glow-cyan)]",
  secondary:
    "bg-[var(--bg-surface-2)] text-[var(--text-primary)] border-[var(--border-default)] hover:border-[var(--border-emphasis)] hover:bg-[var(--bg-surface-3)]",
  ghost:
    "bg-transparent text-[var(--text-body)] border-transparent hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-2)]",
  danger:
    "bg-[var(--accent-danger-muted)] text-[var(--accent-danger)] border-[rgba(255,107,107,0.35)] hover:bg-[rgba(255,107,107,0.18)]",
  outline:
    "bg-transparent text-[var(--accent-intelligence)] border-[var(--accent-intelligence)] hover:bg-[var(--accent-intelligence-muted)]",
};

const sizes: Record<Size, string> = {
  sm: "px-3 py-1.5 text-[var(--text-xs)]",
  md: "px-4 py-2.5 text-[var(--text-sm)]",
  lg: "px-6 py-3 text-[var(--text-sm)]",
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  className?: string;
};

export function Button({
  variant = "primary",
  size = "md",
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={cn(
        "font-mono-label inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] border font-bold",
        "transition-[transform,colors,box-shadow] duration-[var(--duration-fast)]",
        "hover:enabled:scale-[1.01] active:enabled:scale-[0.98]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

type ButtonLinkProps = {
  href: string;
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  className?: string;
};

export function ButtonLink({
  href,
  variant = "outline",
  size = "md",
  children,
  className,
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "font-mono-label inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] border font-bold",
        "transition-[transform,colors] duration-[var(--duration-fast)] hover:scale-[1.01] active:scale-[0.98]",
        variants[variant],
        sizes[size],
        className,
      )}
    >
      {children}
    </Link>
  );
}
