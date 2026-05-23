import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { GENERATION_TOKEN_COST } from "@/lib/ai-generation";
import { createTextTo3dTask, pollTextTo3dTask } from "@/lib/meshy";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const maxDuration = 90;

const MAX_POLLS = 30;
const POLL_INTERVAL = 3000;

type GenerateBody = {
  prompt?: string;
  user_clerk_id?: string;
};

type StudentTokens = {
  tokens_remaining: number;
  models_generated: number | null;
};

function generationFailureResponse(
  student: StudentTokens,
  cause: string,
  status: number,
  options: { id?: string } = {},
) {
  const tokensRemaining = student.tokens_remaining ?? 0;

  return NextResponse.json(
    {
      success: false,
      error: `Generation failed. You have ${tokensRemaining} tokens to try again.`,
      cause,
      canRetry: true,
      tokensRefunded: true,
      tokens_remaining: tokensRemaining,
      id: options.id,
    },
    { status },
  );
}

export async function POST(request: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 },
    );
  }

  let body: GenerateBody;

  try {
    body = (await request.json()) as GenerateBody;
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const prompt = body.prompt?.trim();
  const userClerkId = body.user_clerk_id?.trim();
  if (!prompt) {
    return NextResponse.json(
      { success: false, error: "Enter a description" },
      { status: 400 },
    );
  }

  if (prompt.length > 500) {
    return NextResponse.json(
      { success: false, error: "Prompt must be 500 characters or fewer" },
      { status: 400 },
    );
  }

  if (!userClerkId) {
    return NextResponse.json(
      { success: false, error: "user_clerk_id is required" },
      { status: 400 },
    );
  }

  if (userClerkId !== userId) {
    return NextResponse.json(
      { success: false, error: "Forbidden" },
      { status: 403 },
    );
  }

  const { data: student, error: studentError } = await supabaseAdmin
    .from("students")
    .select("tokens_remaining, models_generated")
    .eq("clerk_id", userClerkId)
    .maybeSingle();

  if (studentError) {
    return NextResponse.json(
      { success: false, error: studentError.message },
      { status: 500 },
    );
  }

  if (!student) {
    return NextResponse.json(
      { success: false, error: "Student profile not found" },
      { status: 404 },
    );
  }

  if ((student.tokens_remaining ?? 0) < GENERATION_TOKEN_COST) {
    return NextResponse.json(
      { success: false, error: "Not enough tokens" },
      { status: 402 },
    );
  }

  let meshyTaskId: string;

  try {
    meshyTaskId = await createTextTo3dTask(prompt);
  } catch (error) {
    const cause =
      error instanceof Error ? error.message : "Service unavailable";
    return generationFailureResponse(student, cause, 502);
  }

  const { data: pendingRow, error: pendingError } = await supabaseAdmin
    .from("ai_generations")
    .insert({
      student_clerk_id: userClerkId,
      prompt,
      model_url: null,
      status: "pending",
      tokens_used: 0,
    })
    .select("*")
    .single();

  if (pendingError || !pendingRow) {
    return NextResponse.json(
      { success: false, error: pendingError?.message ?? "Failed to save generation" },
      { status: 500 },
    );
  }

  try {
    const { modelUrl } = await pollTextTo3dTask(meshyTaskId, {
      maxAttempts: MAX_POLLS,
      intervalMs: POLL_INTERVAL,
    });

    const { data: readyRow, error: readyError } = await supabaseAdmin
      .from("ai_generations")
      .update({
        model_url: modelUrl,
        status: "ready",
        tokens_used: GENERATION_TOKEN_COST,
      })
      .eq("id", pendingRow.id)
      .select("*")
      .single();

    if (readyError || !readyRow) {
      throw new Error(readyError?.message ?? "Failed to update generation");
    }

    const newTokenBalance = student.tokens_remaining - GENERATION_TOKEN_COST;
    const newModelsGenerated = (student.models_generated ?? 0) + 1;

    const { error: studentUpdateError } = await supabaseAdmin
      .from("students")
      .update({
        tokens_remaining: newTokenBalance,
        models_generated: newModelsGenerated,
      })
      .eq("clerk_id", userClerkId);

    if (studentUpdateError) {
      await supabaseAdmin
        .from("ai_generations")
        .update({ status: "failed", tokens_used: 0 })
        .eq("id", pendingRow.id);
      throw new Error(studentUpdateError.message);
    }

    return NextResponse.json({
      success: true,
      id: readyRow.id,
      model_url: readyRow.model_url,
      status: readyRow.status,
      tokens_remaining: newTokenBalance,
    });
  } catch (error) {
    const cause =
      error instanceof Error ? error.message : "Generation failed";

    await supabaseAdmin
      .from("ai_generations")
      .update({
        status: "failed",
        tokens_used: 0,
      })
      .eq("id", pendingRow.id);

    const isTimeout = cause.toLowerCase().includes("timed out");

    return generationFailureResponse(
      student,
      isTimeout ? "Generation timed out. Try again." : cause,
      isTimeout ? 504 : 502,
      { id: pendingRow.id },
    );
  }
}
