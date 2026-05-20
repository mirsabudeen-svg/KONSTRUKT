// app/components/student-stats.tsx
import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function StudentStats() {
  const { userId } = await auth();

  if (!userId) {
    return null;
  }

  try {
    const { data: student } = await supabaseAdmin
      .from("students")
      .select("*")
      .eq("clerk_id", userId)
      .single();

    if (!student) {
      return null;
    }

    const { data: generations } = await supabaseAdmin
      .from("ai_generations")
      .select("*")
      .eq("student_clerk_id", userId);

    const readyGenerations =
      generations?.filter((g) => g.status === "ready").length || 0;

    return (
      <>
        <div className="bg-[var(--bg-surface-1)] border border-[var(--border-default)] rounded-md p-4">
          <p className="text-gray-500 font-primary text-xs mb-2">
            YOUR TOKENS
          </p>
          <p className="text-[var(--accent-intelligence)] font-primary text-xl font-bold">
            {student.tokens_remaining}
          </p>
        </div>

        <div className="bg-[var(--bg-surface-1)] border border-[var(--border-default)] rounded-md p-4">
          <p className="text-gray-500 font-primary text-xs mb-2">
            PROGRESS
          </p>
          <p className="text-[var(--accent-intelligence)] font-primary text-xl font-bold">
            {student.progress_pct}%
          </p>
        </div>

        <div className="bg-[var(--bg-surface-1)] border border-[var(--border-default)] rounded-md p-4">
          <p className="text-gray-500 font-primary text-xs mb-2">
            MODELS READY
          </p>
          <p className="text-[var(--accent-intelligence)] font-primary text-xl font-bold">
            {readyGenerations}
          </p>
        </div>

        <div className="bg-[var(--bg-surface-1)] border border-[var(--border-default)] rounded-md p-4">
          <p className="text-gray-500 font-primary text-xs mb-2">
            BATCH
          </p>
          <p className="text-[var(--accent-intelligence)] font-primary text-xl font-bold">
            {student.batch || "—"}
          </p>
        </div>
      </>
    );
  } catch (error) {
    console.error("[StudentStats Error]", error);
    return null;
  }
}