import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-utils";
import type { AiGenerationRecord } from "@/lib/ai-generation";
import type { StudentRecord } from "@/lib/student";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ clerkId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const gate = await requireAdmin();

  if (!gate.allowed) {
    const status = gate.reason === "unauthenticated" ? 401 : 403;
    return NextResponse.json({ error: gate.reason }, { status });
  }

  const { clerkId } = await context.params;

  const [studentResult, generationsResult] = await Promise.all([
    supabaseAdmin
      .from("students")
      .select("*")
      .eq("clerk_id", clerkId)
      .maybeSingle(),
    supabaseAdmin
      .from("ai_generations")
      .select("*")
      .eq("student_clerk_id", clerkId)
      .order("created_at", { ascending: false }),
  ]);

  if (studentResult.error) {
    return NextResponse.json(
      { error: studentResult.error.message },
      { status: 500 },
    );
  }

  if (!studentResult.data) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (generationsResult.error) {
    return NextResponse.json(
      { error: generationsResult.error.message },
      { status: 500 },
    );
  }

  return NextResponse.json({
    student: studentResult.data as StudentRecord,
    generations: (generationsResult.data ?? []) as AiGenerationRecord[],
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const gate = await requireAdmin();

  if (!gate.allowed) {
    const status = gate.reason === "unauthenticated" ? 401 : 403;
    return NextResponse.json({ error: gate.reason }, { status });
  }

  const { clerkId } = await context.params;

  if (clerkId === gate.userId) {
    return NextResponse.json(
      { error: "You cannot delete your own admin account from here." },
      { status: 400 },
    );
  }

  const { error: generationsError } = await supabaseAdmin
    .from("ai_generations")
    .delete()
    .eq("student_clerk_id", clerkId);

  if (generationsError) {
    return NextResponse.json(
      { error: generationsError.message },
      { status: 500 },
    );
  }

  const { error } = await supabaseAdmin
    .from("students")
    .delete()
    .eq("clerk_id", clerkId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
