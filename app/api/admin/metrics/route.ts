import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-utils";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export type AdminMetrics = {
  totalStudents: number;
  modelsGenerated: number;
  tokensDistributed: number;
  usersThisWeek: number;
};

export async function GET() {
  const gate = await requireAdmin();

  if (!gate.allowed) {
    const status = gate.reason === "unauthenticated" ? 401 : 403;
    return NextResponse.json({ error: gate.reason }, { status });
  }

  const sevenDaysAgo = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000,
  ).toISOString();

  const [
    studentsCount,
    modelsCount,
    tokensSum,
    weeklyUsers,
  ] = await Promise.all([
    supabaseAdmin
      .from("students")
      .select("id", { count: "exact", head: true }),
    supabaseAdmin
      .from("ai_generations")
      .select("id", { count: "exact", head: true })
      .eq("status", "ready"),
    supabaseAdmin.from("students").select("tokens_remaining"),
    supabaseAdmin
      .from("students")
      .select("id", { count: "exact", head: true })
      .gte("created_at", sevenDaysAgo),
  ]);

  const firstError =
    studentsCount.error ??
    modelsCount.error ??
    tokensSum.error ??
    weeklyUsers.error;

  if (firstError) {
    return NextResponse.json({ error: firstError.message }, { status: 500 });
  }

  const tokensDistributed = (tokensSum.data ?? []).reduce(
    (acc, row) => acc + (row.tokens_remaining ?? 0),
    0,
  );

  const metrics: AdminMetrics = {
    totalStudents: studentsCount.count ?? 0,
    modelsGenerated: modelsCount.count ?? 0,
    tokensDistributed,
    usersThisWeek: weeklyUsers.count ?? 0,
  };

  return NextResponse.json(metrics);
}
