"use client";

import { useCallback, useEffect, useState } from "react";
import type { AdminMetrics } from "@/app/api/admin/metrics/route";
import { FadeUp, StaggerGroup } from "@/app/components/motion";
import { Alert } from "@/app/components/ui/alert";
import { Button } from "@/app/components/ui/button";
import { MetricCard } from "@/app/components/ui/metric-card";
import { PageHeader } from "@/app/components/layout/page-shell";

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

    queueMicrotask(() => {
      void fetchMetrics(controller.signal);
    });

    const interval = window.setInterval(() => {
      void fetchMetrics();
    }, REFRESH_INTERVAL_MS);

    return () => {
      controller.abort();
      window.clearInterval(interval);
    };
  }, [fetchMetrics]);

  return (
    <section className="flex flex-col gap-8">
      <PageHeader
        eyebrow="OVERVIEW"
        title="Platform metrics"
        description="Live metrics across the platform. Refreshes every 30 seconds."
        actions={
          <div className="flex items-center gap-3">
            <span className="font-mono-label flex items-center gap-2 text-[10px] text-[var(--text-secondary)]">
              {loading ? (
                <span
                  className="spinner inline-block h-3.5 w-3.5 rounded-full border-2 border-[var(--border-default)] border-t-[var(--accent-intelligence)]"
                  aria-hidden
                />
              ) : (
                <span
                  aria-hidden
                  className="inline-block h-2 w-2 rounded-full"
                  style={{
                    background: error
                      ? "var(--accent-mastery)"
                      : "var(--accent-intelligence)",
                  }}
                />
              )}
              {error
                ? "STALE"
                : updatedAt
                  ? `LIVE · ${formatTime(updatedAt)}`
                  : "LOADING"}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setLoading(true);
                fetchMetrics();
              }}
            >
              REFRESH
            </Button>
          </div>
        }
      />

      {error ? <Alert variant="error">{error}</Alert> : null}

      <FadeUp>
        <StaggerGroup className="grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 xl:grid-cols-4">
          {metricCards.map((card) => (
            <li key={card.key} className="list-none">
              <MetricCard
                label={card.label}
                value={
                  metrics
                    ? formatNumber(metrics[card.key])
                    : loading
                      ? "…"
                      : "—"
                }
                description={card.description}
              />
            </li>
          ))}
        </StaggerGroup>
      </FadeUp>
    </section>
  );
}
