import { auth } from "@clerk/nextjs/server";
import {
  GRIPPER_ENGINEERING_SPEC,
  PROMPT_TEMPLATE,
  VALIDATION_CHECKLIST,
  scorePromptQuality,
} from "@/lib/gripper-specs";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
      });
    }

    const { userDescription, armScale = "medium", purpose = "STEM education", material = "PLA+" } = await req.json();

    if (!userDescription) {
      return new Response(JSON.stringify({ error: "userDescription is required" }), { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not set");
    }

    const systemPrompt = `You are an expert mechanical engineer and STEM robotics educator.

Your task: Convert student design ideas into structured engineering prompts for 3D model generation.

MANDATORY GRIPPER SPECIFICATION (MUST ALWAYS INCLUDE):
${JSON.stringify(GRIPPER_ENGINEERING_SPEC, null, 2)}

PROMPT TEMPLATE TO FOLLOW:
${PROMPT_TEMPLATE}

When generating prompts:
1. Understand what the student wants to build
2. Enhance their idea with engineering specifications
3. ALWAYS include the two-finger parallel gripper with gear synchronization
4. Ensure 3D printability and manufacturability
5. Specify hardware compatibility
6. Include assembly considerations
7. Output a clean, copyable prompt that students can paste directly into the AI Design Studio`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        max_tokens: 1500,
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Student request: "${userDescription}"
Arm scale: ${armScale}
Purpose: ${purpose}
Material: ${material}

Generate a detailed engineering prompt for creating this robotic arm design that follows all mandatory specifications.`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI API error ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    const generatedPrompt = data.choices?.[0]?.message?.content || "";

    // Validate the generated prompt
    const validation = scorePromptQuality(generatedPrompt);

    return new Response(
      JSON.stringify({
        success: true,
        generatedPrompt,
        validation: {
          score: validation.score,
          passed: validation.passed,
          results: validation.results,
          qualityFeedback:
            validation.score >= 90
              ? "🎯 Excellent engineering prompt - ready to use!"
              : validation.score >= 75
                ? "✅ Good prompt - covers all requirements"
                : "⚠️ Prompt needs refinement - check validation results",
        },
        instructions: {
          title: "How to use this prompt:",
          steps: [
            "1. Copy the generated prompt below",
            "2. Go to AI 3D Design Studio",
            "3. Paste into the prompt area",
            "4. Click GENERATE",
          ],
        },
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[Prompt Generator Error]", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Internal server error",
      }),
      { status: 500 }
    );
  }
}