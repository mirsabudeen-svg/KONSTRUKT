import { auth } from "@clerk/nextjs/server";
import {
  GRIPPER_ENGINEERING_SPEC,
  PROMPT_TEMPLATE,
  VALIDATION_CHECKLIST,
  scorePromptQuality,
} from "@/lib/gripper-specs";

interface GeneratePromptRequest {
  userDescription: string;
  armScale?: "small" | "medium" | "large";
  purpose?: string;
  material?: string;
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
      });
    }

    const {
      userDescription,
      armScale = "medium",
      purpose = "STEM education",
      material = "PLA+",
    } = (await req.json()) as GeneratePromptRequest;

    if (!userDescription || typeof userDescription !== "string") {
      return new Response(
        JSON.stringify({
          error: "userDescription is required",
        }),
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not set");
    }

    const systemPrompt = `You are an expert mechanical engineer and STEM robotics educator.

Your task: Convert student design ideas into structured engineering prompts for 3D model generation.

MANDATORY GRIPPER SPECIFICATION (MUST ALWAYS INCLUDE):
${JSON.stringify(GRIPPER_ENGINEERING_SPEC, null, 2)}

ENGINEERING CONSTRAINTS:
- All parts must be 3D printable (FDM compatible)
- Minimum wall thickness: 2.4mm
- Designs must be manufacturable and assembly-ready
- No decorative geometry - everything must be functional

PROMPT TEMPLATE TO FOLLOW:
${PROMPT_TEMPLATE}

VALIDATION RULES:
${VALIDATION_CHECKLIST.map((rule) => `- ${rule.rule}`).join("\n")}

When generating prompts:
1. Understand what the student wants to build
2. Enhance their idea with engineering specifications
3. ALWAYS include the two-finger parallel gripper with gear synchronization
4. Ensure 3D printability and manufacturability
5. Specify hardware compatibility
6. Include assembly considerations
7. Provide clear, detailed specifications

Output a structured engineering prompt that a 3D model generation AI can follow to create a manufacturable, functional design.

Format the output as a clean, copyable prompt that students can paste directly into the AI Design Studio.`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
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

Generate a detailed engineering prompt for creating a ${armScale}-scale robotic arm design that follows all mandatory specifications.`,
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
            "1. Copy the generated prompt below (full text)",
            "2. Go to AI 3D Design Studio",
            "3. Paste into the prompt area",
            "4. Click GENERATE",
            "5. Your engineered design will be created",
          ],
          note: "This prompt is structured to ensure your design is 3D printable and mechanically sound.",
        },
      }),
      {
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("[Prompt Generator Error]", error);
    return new Response(
      JSON.stringify({
        error:
          error instanceof Error ? error.message : "Internal server error",
      }),
      { status: 500 }
    );
  }
}
