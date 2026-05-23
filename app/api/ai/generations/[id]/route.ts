import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { GENERATION_TOKEN_COST } from "@/lib/ai-generation";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(_request: Request, context: RouteContext) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  const { data: generation, error: fetchError } = await supabaseAdmin
    .from("ai_generations")
    .select("*")
    .eq("id", id)
    .eq("student_clerk_id", userId)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  if (!generation) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { error: deleteError } = await supabaseAdmin
    .from("ai_generations")
    .delete()
    .eq("id", id);

  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }

  if (generation.status === "ready") {
    const { data: student } = await supabaseAdmin
      .from("students")
      .select("tokens_remaining, models_generated")
      .eq("clerk_id", userId)
      .maybeSingle();

    if (student) {
      const refund =
        generation.tokens_used > 0
          ? generation.tokens_used
          : GENERATION_TOKEN_COST;

      await supabaseAdmin
        .from("students")
        .update({
          tokens_remaining: (student.tokens_remaining ?? 0) + refund,
          models_generated: Math.max(0, (student.models_generated ?? 0) - 1),
        })
        .eq("clerk_id", userId);
    }
  }

  return NextResponse.json({ success: true });
}
