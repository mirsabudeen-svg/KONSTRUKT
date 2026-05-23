import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-utils";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export type AnalyticsDayBucket = {
  date: string;
  label: string;
  count: number;
};

export type TokenBucket = {
  label: string;
  count: number;
};

export type AdminAnalytics = {
  totalStudents: number;
  modelsThisWeek: number;
  avgTokensPerStudent: number;
  successRate: number;
  totalGenerations: number;
  readyGenerations: number;
  dailyModels: AnalyticsDayBucket[];
  tokenDistribution: TokenBucket[];
};

function startOfDayUtc(date: Date) {
  const next = new Date(date);
  next.setUTCHours(0, 0, 0, 0);
  return next;
}

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function dayLabel(date: Date) {
  return date.toLocaleDateString("en-US", {
    timeZone: "UTC",
    weekday: "short",
  });
}

function bucketTokens(value: number): string {
  if (value <= 0) return "0 tokens";
  if (value <= 5) return "1–5 tokens";
  if (value <= 10) return "6–10 tokens";
  return "11+ tokens";
}

const TOKEN_BUCKET_ORDER = [
  "0 tokens",
  "1–5 tokens",
  "6–10 tokens",
  "11+ tokens",
];

export async function GET() {
  const gate = await requireAdmin();

  if (!gate.allowed) {
    const status = gate.reason === "unauthenticated" ? 401 : 403;
    return NextResponse.json({ error: gate.reason }, { status });
  }

  const today = startOfDayUtc(new Date());
  const sevenDaysAgoStart = new Date(today);
  sevenDaysAgoStart.setUTCDate(today.getUTCDate() - 6);

  const [studentsResult, generationsResult, weeklyReadyResult] =
    await Promise.all([
      supabaseAdmin.from("students").select("tokens_remaining"),
      supabaseAdmin
        .from("ai_generations")
        .select("status, created_at")
        .gte("created_at", sevenDaysAgoStart.toISOString()),
      supabaseAdmin
        .from("ai_generations")
        .select("id", { count: "exact", head: true })
        .eq("status", "ready")
        .gte("created_at", sevenDaysAgoStart.toISOString()),
    ]);

  const overallStatusResult = await supabaseAdmin
    .from("ai_generations")
    .select("status");

  const firstError =
    studentsResult.error ??
    generationsResult.error ??
    weeklyReadyResult.error ??
    overallStatusResult.error;

  if (firstError) {
    return NextResponse.json({ error: firstError.message }, { status: 500 });
  }

  const students = studentsResult.data ?? [];
  const totalStudents = students.length;
  const totalTokens = students.reduce(
    (acc, row) => acc + (row.tokens_remaining ?? 0),
    0,
  );
  const avgTokensPerStudent =
    totalStudents > 0
      ? Number((totalTokens / totalStudents).toFixed(2))
      : 0;

  const overall = overallStatusResult.data ?? [];
  const totalGenerations = overall.length;
  const readyGenerations = overall.filter((row) => row.status === "ready").length;
  const successRate =
    totalGenerations > 0
      ? Number(((readyGenerations / totalGenerations) * 100).toFixed(1))
      : 0;

  const dailyMap = new Map<string, AnalyticsDayBucket>();
  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date(today);
    day.setUTCDate(today.getUTCDate() - offset);
    const key = dayKey(day);
    dailyMap.set(key, {
      date: key,
      label: dayLabel(day),
      count: 0,
    });
  }

  for (const row of generationsResult.data ?? []) {
    if (row.status !== "ready" || !row.created_at) continue;
    const key = dayKey(new Date(row.created_at));
    const bucket = dailyMap.get(key);
    if (bucket) bucket.count += 1;
  }

  const tokenBucketCounts = new Map<string, number>(
    TOKEN_BUCKET_ORDER.map((label) => [label, 0]),
  );
  for (const row of students) {
    const label = bucketTokens(row.tokens_remaining ?? 0);
    tokenBucketCounts.set(label, (tokenBucketCounts.get(label) ?? 0) + 1);
  }

  const analytics: AdminAnalytics = {
    totalStudents,
    modelsThisWeek: weeklyReadyResult.count ?? 0,
    avgTokensPerStudent,
    successRate,
    totalGenerations,
    readyGenerations,
    dailyModels: Array.from(dailyMap.values()),
    tokenDistribution: TOKEN_BUCKET_ORDER.map((label) => ({
      label,
      count: tokenBucketCounts.get(label) ?? 0,
    })),
  };

  return NextResponse.json(analytics);
}
