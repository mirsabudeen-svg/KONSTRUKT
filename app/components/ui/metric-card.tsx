"use client";

import { AnimatedNumber } from "@/app/components/motion";
import { cn } from "@/lib/cn";

export function MetricCard({
  label,
  value,
  description,
  className,
}: {
  label: string;
  value: string | number;
  description?: string;
  className?: string;
}) {
  const numericValue =
    typeof value === "number" ? value : parseInt(String(value).replace(/,/g, ""), 10);

  return (
    <article
      className={cn(
        "card-premium flex min-h-[140px] flex-col gap-3 p-6",
        className,
      )}
    >
      <p className="font-mono-label text-[10px] text-[var(--text-secondary)]">
        {label}
      </p>
      <p className="font-mono text-[2.5rem] font-bold leading-none text-[var(--accent-intelligence)]">
        {typeof value === "number" && !Number.isNaN(numericValue) ? (
          <AnimatedNumber value={numericValue} />
        ) : (
          value
        )}
      </p>
      {description ? (
        <p className="text-[var(--text-sm)] leading-snug text-[var(--text-secondary)]">
          {description}
        </p>
      ) : null}
    </article>
  );
}
