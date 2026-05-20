// app/api/ai/validate-design/route.ts
import { auth } from "@clerk/nextjs/server";
import { scorePromptQuality, VALIDATION_CHECKLIST } from "@/lib/gripper-specs";
import { Anthropic } from "@anthropic-ai/sdk";

const client = new Anthropic();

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

    // Score the prompt
    const validation = scorePromptQuality(prompt);

    // If score is low, use Claude to suggest improvements
    let improvements: string[] = [];
    if (validation.score < 75) {
      const failedChecks = validation.results
        .filter((r) => !r.passed)
        .map((r) => r.rule);

      const improvementResponse = await client.messages.create({
        model: "claude-3-5-sonnet-20241022",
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
      });

      if (improvementResponse.content[0].type === "text") {
        const text = improvementResponse.content[0].text;
        improvements = text
          .split("\n")
          .filter((line) => line.trim().length > 0)
          .map((line) => line.replace(/^\d+\.\s*/, ""));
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