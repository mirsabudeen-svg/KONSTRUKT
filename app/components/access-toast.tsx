"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/app/components/ui/button";

const MESSAGES: Record<string, string> = {
  "admin-required": "Admin access required. You were redirected back to your dashboard.",
};

const DISMISS_AFTER_MS = 6000;

export function AccessToast() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const errorCode = searchParams?.get("error");
  const [dismissedCode, setDismissedCode] = useState<string | null>(null);

  const message = useMemo(() => {
    if (!errorCode) return null;
    return MESSAGES[errorCode] ?? null;
  }, [errorCode]);

  const open = Boolean(message) && dismissedCode !== errorCode;

  useEffect(() => {
    if (!message || !errorCode) return;

    const timer = window.setTimeout(() => {
      setDismissedCode(errorCode);
      const url = new URL(window.location.href);
      url.searchParams.delete("error");
      router.replace(`${url.pathname}${url.search}`, { scroll: false });
    }, DISMISS_AFTER_MS);

    return () => window.clearTimeout(timer);
  }, [message, errorCode, router]);

  return (
    <AnimatePresence>
      {open && message ? (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.25 }}
          className="fixed right-4 top-20 z-[var(--z-toast)] flex max-w-sm flex-col gap-2 rounded-[var(--radius-md)] border border-[rgba(245,166,35,0.4)] border-l-4 border-l-[var(--accent-mastery)] bg-[var(--bg-surface-1)] p-4 shadow-[var(--shadow-lg)]"
        >
          <p className="font-mono-label text-[10px] text-[var(--accent-mastery)]">
            ACCESS DENIED
          </p>
          <p className="text-[var(--text-sm)] leading-relaxed text-[var(--text-primary)]">
            {message}
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="self-end"
            onClick={() => {
              setDismissedCode(errorCode);
              const url = new URL(window.location.href);
              url.searchParams.delete("error");
              router.replace(`${url.pathname}${url.search}`, { scroll: false });
            }}
          >
            DISMISS
          </Button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
