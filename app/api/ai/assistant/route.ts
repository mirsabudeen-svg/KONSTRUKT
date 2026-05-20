import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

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

    const { data: student } = await supabaseAdmin
      .from("students")
      .select("*")
      .eq("clerk_id", userId)
      .single();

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

    const systemPrompt = `You are KONSTRUKT, an AI assistant for a robotics & AI learning platform.

Student Profile:
- Name: ${student.name}
- Batch: ${student.batch}
- Trainer: ${student.trainer_name || "Unassigned"}
- Tokens Remaining: ${student.tokens_remaining}
- Progress: ${student.progress_pct}%
- Models Generated (Ready): ${readyGenerations}
- Modules Completed: ${modules?.length || 10} total modules

Rules:
1. Answer factually based on student data
2. Be encouraging
3. Each AI generation costs 10 tokens
4. Stay focused on KONSTRUKT content
5. Keep responses under 150 words`;

    // Direct HTTP call — no SDK, no proxy dependency
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY!,
        "anthropic-version": "2023-06-01",
        "anthropic-beta": "messages-2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 500,
        system: systemPrompt,
        messages: [{ role: "user", content: message }],
        stream: true,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Anthropic API error: ${error}`);
    }

    // Stream response directly back to client
    return new Response(response.body, {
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
      { status: 500 }
    );
  }
}