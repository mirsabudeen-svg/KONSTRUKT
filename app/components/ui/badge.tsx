import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type BadgeVariant = "cyan" | "amber" | "muted" | "danger" | "success";

const styles: Record<BadgeVariant, string> = {
  cyan: "text-[var(--accent-intelligence)] border-[var(--border-emphasis)] bg-[var(--accent-intelligence-muted)]",
  amber:
    "text-[var(--accent-mastery)] border-[rgba(245,166,35,0.35)] bg-[var(--accent-mastery-muted)]",
  muted: "text-[var(--text-secondary)] border-[var(--border-default)] bg-[var(--bg-surface-2)]",
  danger:
    "text-[var(--accent-danger)] border-[rgba(255,107,107,0.35)] bg-[var(--accent-danger-muted)]",
  success:
    "text-[var(--accent-intelligence)] border-[var(--border-emphasis)] bg-[var(--accent-intelligence-muted)]",
};

export function Badge({
  children,
  variant = "cyan",
  className,
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "font-mono-label inline-flex items-center rounded-[var(--radius-full)] border px-2.5 py-1 text-[10px] font-bold",
        styles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
