import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function PageShell({
  children,
  className,
  maxWidth = "max-w-7xl",
}: {
  children: ReactNode;
  className?: string;
  maxWidth?: string;
}) {
  return (
    <div className={cn("relative z-[1] mx-auto w-full px-4 py-8 md:px-6 md:py-10", maxWidth, className)}>
      {children}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: ReactNode;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-2">
        {eyebrow ? (
          <p className="font-mono-label text-[10px] text-[var(--text-secondary)]">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
        {description ? (
          <p className="max-w-2xl text-[var(--text-sm)] text-[var(--text-secondary)]">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

export function LoadingScreen({ message = "Loading…" }: { message?: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <span className="spinner h-8 w-8 rounded-full border-2 border-[var(--border-default)] border-t-[var(--accent-intelligence)]" />
      <p className="font-mono-label text-[var(--text-xs)] text-[var(--text-secondary)]">
        {message}
      </p>
    </div>
  );
}
