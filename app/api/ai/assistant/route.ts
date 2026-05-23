import { auth } from "@clerk/nextjs/server";
import { anthropicClient } from "@/lib/anthropic-client";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
      });
    }

    const { message } = await req.json();
    if (!message) {
      return new Response(JSON.stringify({ error: "Message required" }), {
        status: 400,
      });
    }

    const { data: student, error: studentError } = await supabaseAdmin
      .from("students")
      .select("*")
      .eq("clerk_id", userId)
      .single();

    if (studentError) {
      console.error("[AI Assistant] Student lookup failed:", studentError);
      const isNotFound = studentError.code === "PGRST116";

      return new Response(
        JSON.stringify({
          error: isNotFound
            ? "Student not found"
            : studentError.message ?? "Failed to load student profile",
        }),
        { status: isNotFound ? 404 : 500 },
      );
    }

    if (!student) {
      return new Response(JSON.stringify({ error: "Student not found" }), {
        status: 404,
      });
    }

    const { data: modules } = await supabaseAdmin
      .from("modules")
      .select("*")
      .order("day_number", { ascending: true });

    const { data: generations } = await supabaseAdmin
      .from("ai_generations")
      .select("*")
      .eq("student_clerk_id", userId);

    const readyGenerations =
      generations?.filter((g) => g.status === "ready").length || 0;

    const systemPrompt = `You are KONSTRUKT, an AI assistant for a robotics and AI learning platform for children.

Student Profile:
- Name: ${student.name}
- Batch: ${student.batch}
- Trainer: ${student.trainer_name || "Unassigned"}
- Tokens Remaining: ${student.tokens_remaining}
- Progress: ${student.progress_pct}%
- Models Generated (Ready): ${readyGenerations}
- Total Modules: ${modules?.length || 10}

Rules:
1. Answer factually based on student data above
2. Be encouraging and friendly
3. Each AI 3D generation costs 10 tokens
4. Stay focused on KONSTRUKT content only
5. Keep responses under 150 words`;

    const stream = anthropicClient.messages.stream({
      model: "claude-sonnet-4-20250514",
      max_tokens: 500,
      system: systemPrompt,
      messages: [{ role: "user", content: message }],
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (
              event.type === "content_block_delta" &&
              event.delta.type === "text_delta"
            ) {
              controller.enqueue(encoder.encode(event.delta.text));
            }
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (error) {
    console.error("[AI Assistant Error]", error);
    return new Response(
      JSON.stringify({
        error:
          error instanceof Error ? error.message : "Internal server error",
      }),
      { status: 500 },
    );
  }
}
