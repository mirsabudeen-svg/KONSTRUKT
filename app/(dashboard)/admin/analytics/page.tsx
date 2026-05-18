"use client";

import {
  useCallback,
  useEffect,
  useState,
  type CSSProperties,
} from "react";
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

const REFRESH_INTERVAL_MS = 60_000;

const PIE_COLORS = [
  "#888888",
  "#f5a623",
  "#00e5cc",
  "#00fff0",
];

const cardStyle: CSSProperties = {
  background: "var(--bg-surface-1)",
  border: "1px solid var(--border-default)",
  borderRadius: "var(--radius-md)",
  padding: "var(--space-6)",
  display: "flex",
  flexDirection: "column",
  gap: 12,
  minHeight: 140,
};

const labelStyle: CSSProperties = {
  margin: 0,
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: "0.1em",
  color: "var(--text-secondary)",
};

const numberStyle: CSSProperties = {
  margin: 0,
  fontSize: 40,
  fontWeight: 700,
  lineHeight: 1,
  color: "var(--accent-intelligence)",
  fontFamily: "var(--font-primary)",
};

const descStyle: CSSProperties = {
  margin: 0,
  fontSize: 12,
  color: "var(--text-secondary)",
  lineHeight: 1.4,
};

const tooltipStyle: CSSProperties = {
  background: "var(--bg-surface-2)",
  border: "1px solid var(--border-default)",
  borderRadius: "var(--radius-md)",
  color: "var(--text-primary)",
  fontFamily: "var(--font-primary)",
  fontSize: 12,
};

const tickStyle = {
  fill: "#888888",
  fontFamily: "var(--font-primary)",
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
    fetchAnalytics(controller.signal);

    const interval = window.setInterval(() => {
      fetchAnalytics();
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
      description: `${analytics?.readyGenerations ?? 0} / ${
        analytics?.totalGenerations ?? 0
      } generations`,
    },
  ];

  const pieData = (analytics?.tokenDistribution ?? []).filter(
    (item) => item.count > 0,
  );

  return (
    <section
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-8)",
      }}
    >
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
            ANALYTICS
          </p>
          <h2
            style={{
              margin: 0,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.02em",
              color: "var(--text-primary)",
            }}
          >
            PLATFORM HEALTH
          </h2>
          <p style={{ margin: "4px 0 0", color: "var(--text-body)", fontSize: 13 }}>
            Refreshes every 60 seconds.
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
              fetchAnalytics();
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

      <ul className="grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((card) => (
          <li key={card.label} style={cardStyle}>
            <p style={labelStyle}>{card.label}</p>
            <p style={numberStyle}>{card.value}</p>
            <p style={descStyle}>{card.description}</p>
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <article
          style={{
            background: "var(--bg-surface-1)",
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-md)",
            padding: "var(--space-6)",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <header
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
            }}
          >
            <h3
              style={{
                margin: 0,
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: "0.05em",
                color: "var(--text-primary)",
              }}
            >
              MODELS GENERATED · LAST 7 DAYS
            </h3>
            <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>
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

          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics?.dailyModels ?? []}
                margin={{ top: 16, right: 16, bottom: 8, left: 0 }}
              >
                <XAxis
                  dataKey="label"
                  tick={tickStyle}
                  axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={tickStyle}
                  axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  cursor={{ fill: "rgba(0, 229, 204, 0.08)" }}
                />
                <Bar
                  dataKey="count"
                  fill="#00e5cc"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article
          style={{
            background: "var(--bg-surface-1)",
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-md)",
            padding: "var(--space-6)",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <header
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
            }}
          >
            <h3
              style={{
                margin: 0,
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: "0.05em",
                color: "var(--text-primary)",
              }}
            >
              TOKEN DISTRIBUTION
            </h3>
            <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>
              {analytics ? `${formatNumber(analytics.totalStudents)} students` : "—"}
            </span>
          </header>

          <div style={{ width: "100%", height: 280 }}>
            {pieData.length === 0 ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100%",
                  color: "var(--text-secondary)",
                  fontSize: 13,
                }}
              >
                No students yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value) => formatNumber(Number(value ?? 0))}
                  />
                  <Legend
                    verticalAlign="bottom"
                    align="center"
                    iconType="square"
                    wrapperStyle={{
                      fontFamily: "var(--font-primary)",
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
