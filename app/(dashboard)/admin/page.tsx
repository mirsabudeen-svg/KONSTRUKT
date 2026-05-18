"use client";

import { useCallback, useEffect, useState } from "react";
import type { AdminMetrics } from "@/app/api/admin/metrics/route";

const REFRESH_INTERVAL_MS = 30_000;

const metricCards: Array<{
  key: keyof AdminMetrics;
  label: string;
  description: string;
}> = [
  {
    key: "totalStudents",
    label: "TOTAL STUDENTS",
    description: "All registered students",
  },
  {
    key: "modelsGenerated",
    label: "MODELS GENERATED",
    description: "AI generations marked ready",
  },
  {
    key: "tokensDistributed",
    label: "TOKENS DISTRIBUTED",
    description: "Sum of tokens across students",
  },
  {
    key: "usersThisWeek",
    label: "USERS THIS WEEK",
    description: "Joined in the last 7 days",
  },
];

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatTime(date: Date) {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const fetchMetrics = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch("/api/admin/metrics", {
        cache: "no-store",
        signal,
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(payload.error ?? `Failed (${response.status})`);
      }

      const data = (await response.json()) as AdminMetrics;
      setMetrics(data);
      setError(null);
      setUpdatedAt(new Date());
    } catch (caught) {
      if ((caught as Error).name === "AbortError") return;
      setError(caught instanceof Error ? caught.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchMetrics(controller.signal);

    const interval = window.setInterval(() => {
      fetchMetrics();
    }, REFRESH_INTERVAL_MS);

    return () => {
      controller.abort();
      window.clearInterval(interval);
    };
  }, [fetchMetrics]);

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-8)" }}>
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <p
            style={{
              margin: "0 0 4px",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "var(--text-secondary)",
            }}
          >
            OVERVIEW
          </p>
          <p style={{ margin: 0, color: "var(--text-body)", fontSize: 14 }}>
            Live metrics across the platform. Refreshes every 30 seconds.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontSize: 11,
            color: "var(--text-secondary)",
            fontWeight: 700,
            letterSpacing: "0.05em",
          }}
        >
          {loading ? (
            <span
              className="ai-design-spinner"
              aria-hidden
              style={{
                width: 14,
                height: 14,
                border: "2px solid var(--border-default)",
                borderTopColor: "var(--accent-intelligence)",
                borderRadius: "50%",
              }}
            />
          ) : (
            <span
              aria-hidden
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: error
                  ? "var(--accent-mastery)"
                  : "var(--accent-intelligence)",
              }}
            />
          )}
          {error
            ? "STALE"
            : updatedAt
              ? `LIVE · UPDATED ${formatTime(updatedAt)}`
              : "LOADING"}
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              fetchMetrics();
            }}
            style={{
              fontFamily: "var(--font-primary)",
              fontWeight: 700,
              fontSize: 11,
              letterSpacing: "0.05em",
              padding: "6px 12px",
              background: "transparent",
              color: "var(--accent-intelligence)",
              border: "1px solid var(--accent-intelligence)",
              borderRadius: "var(--radius-sm)",
              cursor: "pointer",
            }}
          >
            REFRESH
          </button>
        </div>
      </header>

      {error ? (
        <div
          role="alert"
          style={{
            padding: 12,
            borderRadius: "var(--radius-md)",
            border: "1px solid rgba(255, 68, 68, 0.4)",
            background: "rgba(255, 68, 68, 0.1)",
            color: "#ff6b6b",
            fontSize: 13,
          }}
        >
          {error}
        </div>
      ) : null}

      <ul
        className="grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 xl:grid-cols-4"
        style={{ margin: 0 }}
      >
        {metricCards.map((card) => (
          <li
            key={card.key}
            style={{
              background: "var(--bg-surface-1)",
              border: "1px solid var(--border-default)",
              borderRadius: "var(--radius-md)",
              padding: "var(--space-6)",
              display: "flex",
              flexDirection: "column",
              gap: 12,
              minHeight: 140,
            }}
          >
            <p
              style={{
                margin: 0,
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.1em",
                color: "var(--text-secondary)",
              }}
            >
              {card.label}
            </p>
            <p
              style={{
                margin: 0,
                fontSize: 40,
                fontWeight: 700,
                lineHeight: 1,
                color: "var(--accent-intelligence)",
                fontFamily: "var(--font-primary)",
              }}
            >
              {metrics ? formatNumber(metrics[card.key]) : loading ? "…" : "—"}
            </p>
            <p
              style={{
                margin: 0,
                fontSize: 12,
                color: "var(--text-secondary)",
                lineHeight: 1.4,
              }}
            >
              {card.description}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
