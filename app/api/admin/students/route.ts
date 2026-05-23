import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-utils";
import type { StudentRecord } from "@/lib/student";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function GET() {
  const gate = await requireAdmin();

  if (!gate.allowed) {
    const status = gate.reason === "unauthenticated" ? 401 : 403;
    return NextResponse.json({ error: gate.reason }, { status });
  }

  const { data, error } = await supabaseAdmin
    .from("students")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ students: (data ?? []) as StudentRecord[] });
}
