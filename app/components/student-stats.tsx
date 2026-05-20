import { auth } from "@clerk/nextjs/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <article className="card-premium flex flex-col gap-2 p-4">
      <p className="font-mono-label text-[10px] text-[var(--text-secondary)]">
        {label}
      </p>
      <p className="font-mono text-xl font-bold leading-none text-[var(--accent-intelligence)]">
        {value}
      </p>
    </article>
  );
}

async function fetchStudentStats(userId: string) {
  const { data: student, error: studentError } = await supabaseAdmin
    .from("students")
    .select("*")
    .eq("clerk_id", userId)
    .single();

  if (studentError || !student) {
    return null;
  }

  const { data: generations, error: generationsError } = await supabaseAdmin
    .from("ai_generations")
    .select("*")
    .eq("student_clerk_id", userId);

  if (generationsError) {
    return null;
  }

  const readyGenerations =
    generations?.filter((g) => g.status === "ready").length || 0;

  return { student, readyGenerations };
}

export async function StudentStats() {
  const { userId } = await auth();

  if (!userId) {
    return null;
  }

  let stats: Awaited<ReturnType<typeof fetchStudentStats>> = null;

  try {
    stats = await fetchStudentStats(userId);
  } catch (error) {
    console.error("[StudentStats Error]", error);
    return null;
  }

  if (!stats) {
    return null;
  }

  const { student, readyGenerations } = stats;

  return (
    <>
      <StatCard label="YOUR TOKENS" value={student.tokens_remaining} />
      <StatCard label="PROGRESS" value={`${student.progress_pct}%`} />
      <StatCard label="MODELS READY" value={readyGenerations} />
      <StatCard label="BATCH" value={student.batch || "—"} />
    </>
  );
}
