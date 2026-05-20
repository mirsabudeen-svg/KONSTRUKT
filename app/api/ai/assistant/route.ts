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

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not set");
    }

    // Call OpenAI API with streaming
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        max_tokens: 500,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI API error ${response.status}: ${errorText}`);
    }

    // Parse SSE stream and extract text content
    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        const reader = response.body!.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6);
              if (data === "[DONE]") {
                controller.close();
                return;
              }
              try {
                const parsed = JSON.parse(data);
                const content =
                  parsed.choices?.[0]?.delta?.content;
                if (content) {
                  controller.enqueue(encoder.encode(content));
                }
              } catch {
                // Skip invalid JSON lines
              }
            }
          }
        }
        controller.close();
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
      { status: 500 }
    );
  }
}