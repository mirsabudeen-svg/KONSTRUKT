import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { StudentRecord } from "@/lib/student";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";

type CreateStudentBody = {
  clerk_id?: string;
  email?: string;
  name?: string;
};

const DEFAULT_STUDENT = {
  tokens_remaining: 10,
  badge_status: "Future Kontraktor",
  batch: "Batch 01",
  trainer_name: null,
  progress_pct: 0,
};

export async function POST(request: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: CreateStudentBody;

  try {
    body = (await request.json()) as CreateStudentBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { clerk_id, email, name } = body;

  if (!clerk_id || !email || !name) {
    return NextResponse.json(
      { error: "clerk_id, email, and name are required" },
      { status: 400 },
    );
  }

  if (clerk_id !== userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { data: existing, error: existingError } = await supabaseAdmin
    .from("students")
    .select("*")
    .eq("clerk_id", clerk_id)
    .maybeSingle();

  if (existingError) {
    return NextResponse.json(
      { error: existingError.message },
      { status: 500 },
    );
  }

  if (existing) {
    return NextResponse.json(existing as StudentRecord);
  }

  const { data: created, error: createError } = await supabaseAdmin
    .from("students")
    .insert({
      clerk_id,
      email,
      name,
      ...DEFAULT_STUDENT,
    })
    .select("*")
    .single();

  if (createError) {
    return NextResponse.json({ error: createError.message }, { status: 500 });
  }

  return NextResponse.json(created as StudentRecord, { status: 201 });
}
