import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { AiGenerationRecord } from "@/lib/ai-generation";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabaseAdmin
    .from("ai_generations")
    .select("*")
    .eq("student_clerk_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ generations: (data ?? []) as AiGenerationRecord[] });
}
