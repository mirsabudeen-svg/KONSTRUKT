import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type AlertVariant = "error" | "warning" | "info" | "success";

const styles: Record<AlertVariant, string> = {
  error:
    "border-[rgba(255,107,107,0.4)] bg-[var(--accent-danger-muted)] text-[var(--accent-danger)]",
  warning:
    "border-[rgba(245,166,35,0.4)] bg-[var(--accent-mastery-muted)] text-[var(--accent-mastery)]",
  info: "border-[var(--border-emphasis)] bg-[var(--accent-intelligence-muted)] text-[var(--accent-intelligence)]",
  success:
    "border-[var(--border-emphasis)] bg-[var(--accent-intelligence-muted)] text-[var(--accent-intelligence)]",
};

export function Alert({
  children,
  variant = "error",
  className,
  role = "alert",
}: {
  children: ReactNode;
  variant?: AlertVariant;
  className?: string;
  role?: "alert" | "status";
}) {
  return (
    <div
      role={role}
      className={cn(
        "rounded-[var(--radius-md)] border px-4 py-3 text-[var(--text-sm)] leading-relaxed",
        styles[variant],
        className,
      )}
    >
      {children}
    </div>
  );
}
