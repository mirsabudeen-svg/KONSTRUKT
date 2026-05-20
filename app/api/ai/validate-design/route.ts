import { auth } from "@clerk/nextjs/server";
import { scorePromptQuality } from "@/lib/gripper-specs";

interface ValidateDesignRequest {
  prompt: string;
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
      });
    }

    const { prompt } = (await req.json()) as ValidateDesignRequest;

    if (!prompt || typeof prompt !== "string") {
      return new Response(
        JSON.stringify({ error: "Prompt is required" }),
        { status: 400 }
      );
    }

    const validation = scorePromptQuality(prompt);

    let improvements: string[] = [];
    if (validation.score < 75) {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) {
        throw new Error("OPENAI_API_KEY is not set");
      }

      const failedChecks = validation.results
        .filter((r) => !r.passed)
        .map((r) => r.rule);

      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          max_tokens: 500,
          messages: [
            {
              role: "user",
              content: `The following design prompt failed validation checks: ${failedChecks.join(", ")}

Here's the prompt:
"${prompt}"

Provide 3-4 specific suggestions to improve this prompt to meet all engineering requirements. Keep suggestions concise and actionable.`,
            },
          ],
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenAI API error ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      const text = data.choices?.[0]?.message?.content || "";
      if (text) {
        improvements = text
          .split("\n")
          .filter((line: string) => line.trim().length > 0)
          .map((line: string) => line.replace(/^\d+\.\s*/, ""));
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        validation: {
          score: validation.score,
          passed: validation.passed,
          results: validation.results,
        },
        feedback: {
          status: validation.passed ? "✅ READY" : "⚠️ NEEDS IMPROVEMENT",
          message:
            validation.score >= 90
              ? "Excellent prompt! Ready to generate your design."
              : validation.score >= 75
                ? "Good prompt. Some improvements possible but ready to use."
                : "Prompt needs improvements. See suggestions below.",
          improvements,
        },
        readyToGenerate: validation.passed,
      }),
      {
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("[Design Validation Error]", error);
    return new Response(
      JSON.stringify({
        error:
          error instanceof Error ? error.message : "Internal server error",
      }),
      { status: 500 }
    );
  }
}
