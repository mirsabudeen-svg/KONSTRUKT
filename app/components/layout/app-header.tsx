"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/app/components/ui/button";
import { cn } from "@/lib/cn";

export function AppHeader({
  brandHref = "/student",
  brand = "KONSTRUKT",
  email,
  onSignOut,
  children,
  className,
}: {
  brandHref?: string;
  brand?: string;
  email?: string | null;
  onSignOut?: () => void;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "glass-panel sticky top-0 z-[var(--z-sticky)] flex h-16 flex-wrap items-center justify-between gap-3 px-4 md:px-6",
        className,
      )}
    >
      <motion.div
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35 }}
      >
        <Link
          href={brandHref}
          className="font-mono text-sm font-bold tracking-[0.12em] text-[var(--accent-intelligence)] transition-colors hover:text-[var(--accent-intelligence-hover)]"
        >
          {brand}
        </Link>
      </motion.div>

      <nav className="flex flex-wrap items-center gap-3 md:gap-4">
        {children}
        {email ? (
          <span className="hidden text-[var(--text-sm)] text-[var(--text-secondary)] sm:inline">
            {email}
          </span>
        ) : null}
        {onSignOut ? (
          <Button variant="outline" size="sm" onClick={onSignOut}>
            SIGN OUT
          </Button>
        ) : null}
      </nav>
    </header>
  );
}
