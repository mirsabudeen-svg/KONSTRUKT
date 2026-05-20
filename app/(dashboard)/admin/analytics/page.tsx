"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AdminAnalytics } from "@/app/api/admin/analytics/route";
import { FadeUp, StaggerGroup } from "@/app/components/motion";
import { PageHeader } from "@/app/components/layout/page-shell";
import { Alert } from "@/app/components/ui/alert";
import { Button } from "@/app/components/ui/button";
import { MetricCard } from "@/app/components/ui/metric-card";
const REFRESH_INTERVAL_MS = 60_000;

const PIE_COLORS = ["#525252", "#f5a623", "#00e5cc", "#5ffff0"];

const chartTick = {
  fill: "#737373",
  fontSize: 11,
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatTime(date: Date) {
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const fetchAnalytics = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch("/api/admin/analytics", {
        cache: "no-store",
        signal,
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(payload.error ?? `Failed (${response.status})`);
      }
      const data = (await response.json()) as AdminAnalytics;
      setAnalytics(data);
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
      void fetchAnalytics(controller.signal);
    });

    const interval = window.setInterval(() => {
      void fetchAnalytics();
    }, REFRESH_INTERVAL_MS);

    return () => {
      controller.abort();
      window.clearInterval(interval);
    };
  }, [fetchAnalytics]);

  const metricCards = [
    {
      label: "TOTAL STUDENTS",
      value: analytics ? formatNumber(analytics.totalStudents) : "—",
      description: "All registered students",
    },
    {
      label: "MODELS THIS WEEK",
      value: analytics ? formatNumber(analytics.modelsThisWeek) : "—",
      description: "Ready generations in last 7 days",
    },
    {
      label: "AVG TOKENS / STUDENT",
      value: analytics ? formatNumber(analytics.avgTokensPerStudent) : "—",
      description: "Mean tokens remaining",
    },
    {
      label: "MESHY SUCCESS RATE",
      value: analytics ? `${analytics.successRate}%` : "—",
      description: `${analytics?.readyGenerations ?? 0} / ${analytics?.totalGenerations ?? 0} generations`,
    },
  ];

  const pieData = (analytics?.tokenDistribution ?? []).filter(
    (item) => item.count > 0,
  );

  return (
    <section className="flex flex-col gap-8">
      <PageHeader
        eyebrow="ANALYTICS"
        title="Platform health"
        description="Refreshes every 60 seconds."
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
                fetchAnalytics();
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
            <li key={card.label} className="list-none">
              <MetricCard
                label={card.label}
                value={card.value}
                description={card.description}
              />
            </li>
          ))}
        </StaggerGroup>
      </FadeUp>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <article className="card-premium flex flex-col gap-4 p-6">
          <header className="flex items-baseline justify-between gap-4">
            <h3 className="font-mono-label m-0 text-xs text-[var(--text-primary)]">
              MODELS GENERATED · LAST 7 DAYS
            </h3>
            <span className="text-[11px] text-[var(--text-secondary)]">
              {analytics
                ? formatNumber(
                    analytics.dailyModels.reduce(
                      (acc, bucket) => acc + bucket.count,
                      0,
                    ),
                  )
                : "—"}{" "}
              total
            </span>
          </header>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics?.dailyModels ?? []}
                margin={{ top: 16, right: 16, bottom: 8, left: 0 }}
              >
                <XAxis
                  dataKey="label"
                  tick={chartTick}
                  axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={chartTick}
                  axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--bg-surface-2)",
                    border: "1px solid var(--border-default)",
                    borderRadius: "var(--radius-md)",
                    color: "var(--text-primary)",
                    fontSize: 12,
                  }}
                  cursor={{ fill: "rgba(0, 229, 204, 0.08)" }}
                />
                <Bar
                  dataKey="count"
                  fill="var(--accent-intelligence)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="card-premium flex flex-col gap-4 p-6">
          <header className="flex items-baseline justify-between gap-4">
            <h3 className="font-mono-label m-0 text-xs text-[var(--text-primary)]">
              TOKEN DISTRIBUTION
            </h3>
            <span className="text-[11px] text-[var(--text-secondary)]">
              {analytics ? `${formatNumber(analytics.totalStudents)} students` : "—"}
            </span>
          </header>
          <div className="h-[280px] w-full">
            {pieData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-[var(--text-sm)] text-[var(--text-secondary)]">
                No students yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    contentStyle={{
                      background: "var(--bg-surface-2)",
                      border: "1px solid var(--border-default)",
                      borderRadius: "var(--radius-md)",
                      color: "var(--text-primary)",
                      fontSize: 12,
                    }}
                    formatter={(value) => formatNumber(Number(value ?? 0))}
                  />
                  <Legend
                    verticalAlign="bottom"
                    align="center"
                    iconType="square"
                    wrapperStyle={{
                      fontSize: 11,
                      color: "var(--text-secondary)",
                      letterSpacing: "0.05em",
                    }}
                  />
                  <Pie
                    data={pieData}
                    dataKey="count"
                    nameKey="label"
                    innerRadius={48}
                    outerRadius={88}
                    paddingAngle={2}
                    stroke="var(--bg-surface-1)"
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={entry.label}
                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}
