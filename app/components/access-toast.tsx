"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const MESSAGES: Record<string, string> = {
  "admin-required": "Admin access required. You were redirected back to your dashboard.",
};

const DISMISS_AFTER_MS = 6000;

export function AccessToast() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const errorCode = searchParams?.get("error");
  const [open, setOpen] = useState(false);

  const message = useMemo(() => {
    if (!errorCode) return null;
    return MESSAGES[errorCode] ?? null;
  }, [errorCode]);

  useEffect(() => {
    if (!message) return;
    setOpen(true);

    const timer = window.setTimeout(() => {
      setOpen(false);
      const url = new URL(window.location.href);
      url.searchParams.delete("error");
      router.replace(`${url.pathname}${url.search}`, { scroll: false });
    }, DISMISS_AFTER_MS);

    return () => window.clearTimeout(timer);
  }, [message, router]);

  if (!open || !message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        top: 80,
        right: 16,
        maxWidth: 360,
        zIndex: 2000,
        background: "var(--bg-surface-1)",
        border: "1px solid var(--accent-mastery)",
        borderLeftWidth: 4,
        borderRadius: "var(--radius-md)",
        padding: 16,
        boxShadow: "0 12px 24px rgba(0, 0, 0, 0.35)",
        fontFamily: "var(--font-primary)",
        color: "var(--text-primary)",
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <p
        style={{
          margin: 0,
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: "0.1em",
          color: "var(--accent-mastery)",
        }}
      >
        ACCESS DENIED
      </p>
      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>{message}</p>
      <button
        type="button"
        onClick={() => {
          setOpen(false);
          const url = new URL(window.location.href);
          url.searchParams.delete("error");
          router.replace(`${url.pathname}${url.search}`, { scroll: false });
        }}
        style={{
          alignSelf: "flex-end",
          fontFamily: "var(--font-primary)",
          fontWeight: 700,
          fontSize: 10,
          letterSpacing: "0.1em",
          padding: "4px 8px",
          background: "transparent",
          color: "var(--text-secondary)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-sm)",
          cursor: "pointer",
        }}
      >
        DISMISS
      </button>
    </div>
  );
}
