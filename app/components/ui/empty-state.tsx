import type { ReactNode } from "react";
import { ButtonLink } from "@/app/components/ui/button";

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  icon,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      {icon ? (
        <div className="flex h-14 w-14 items-center justify-center rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface-2)] text-[var(--accent-intelligence)]">
          {icon}
        </div>
      ) : null}
      <h3 className="text-lg font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="max-w-md text-[var(--text-sm)] text-[var(--text-secondary)]">
        {description}
      </p>
      {actionLabel && actionHref ? (
        <ButtonLink href={actionHref} variant="outline">
          {actionLabel}
        </ButtonLink>
      ) : null}
    </div>
  );
}
