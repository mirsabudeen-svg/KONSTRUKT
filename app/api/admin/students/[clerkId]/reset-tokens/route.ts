import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-utils";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

const DEFAULT_TOKENS = 10;

type RouteContext = {
  params: Promise<{ clerkId: string }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const gate = await requireAdmin();

  if (!gate.allowed) {
    const status = gate.reason === "unauthenticated" ? 401 : 403;
    return NextResponse.json({ error: gate.reason }, { status });
  }

  const { clerkId } = await context.params;

  const { data, error } = await supabaseAdmin
    .from("students")
    .update({ tokens_remaining: DEFAULT_TOKENS })
    .eq("clerk_id", clerkId)
    .select("clerk_id, tokens_remaining")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
    clerk_id: data.clerk_id,
    tokens_remaining: data.tokens_remaining,
  });
}
