"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { trainingModules } from "@/lib/student-dashboard-data";
import type { StudentRecord } from "@/lib/student";
import { formatBatchLabel } from "@/lib/student";

export interface StudentModule {
  id: string;
  title: string;
  description: string;
  icon: string;
  status: "locked" | "in_progress" | "completed";
  progress: number;
  completedAt?: string;
  startedAt?: string;
  sequence: number;
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  batch: string;
  batchStartDate: string;
  trainer?: {
    id: string;
    name: string;
    email: string;
  };
  role: string;
  joinedAt: string;
  totalTokens: number;
  usedTokens: number;
  programCompletion: number;
}

const MODULE_ICONS = ["cpu", "code", "printer", "zap", "wrench", "settings"];
const DEFAULT_TOTAL_TOKENS = 10;

type ClerkInfo = {
  email: string;
  name: string;
};

type StudentModuleRow = {
  id: string;
  status: string;
  progress: number;
  completed_at?: string | null;
  started_at?: string | null;
  sequence: number;
  module: {
    title: string;
    description?: string | null;
    icon: string;
  } | null;
};

function mapRecordToProfile(
  record: StudentRecord,
  programCompletion: number,
): StudentProfile {
  const totalTokens = DEFAULT_TOTAL_TOKENS;
  const usedTokens = Math.max(0, totalTokens - (record.tokens_remaining ?? 0));

  return {
    id: record.id,
    name: record.name,
    email: record.email,
    batch: formatBatchLabel(record.batch),
    batchStartDate: record.created_at ?? new Date().toISOString(),
    trainer: record.trainer_name
      ? {
          id: "",
          name: record.trainer_name,
          email: "",
        }
      : undefined,
    role: record.role ?? "student",
    joinedAt: record.created_at ?? new Date().toISOString(),
    totalTokens,
    usedTokens,
    programCompletion,
  };
}

function deriveModulesFromRecord(record: StudentRecord): StudentModule[] {
  const completedDays = record.days_completed ?? 0;
  const progressPct = record.progress_pct ?? 0;

  return trainingModules.slice(0, 6).map((module, index) => {
    const day = module.day;
    let status: StudentModule["status"] = "locked";
    let progress = 0;

    if (module.status === "completed" || day <= completedDays) {
      status = "completed";
      progress = 100;
    } else if (module.status === "unlocked" || day === completedDays + 1) {
      status = "in_progress";
      progress =
        day === completedDays + 1
          ? Math.max(10, Math.min(100, progressPct || 35))
          : 0;
    }

    return {
      id: `module-day-${day}`,
      title: module.title,
      description: "",
      icon: MODULE_ICONS[index % MODULE_ICONS.length],
      status,
      progress,
      sequence: day,
    };
  });
}

function transformModuleRows(rows: StudentModuleRow[]): StudentModule[] {
  return rows
    .filter((row) => row.module)
    .map((row) => ({
      id: row.id,
      title: row.module!.title,
      description: row.module!.description ?? "",
      icon: row.module!.icon,
      status: row.status as StudentModule["status"],
      progress: row.progress ?? 0,
      completedAt: row.completed_at ?? undefined,
      startedAt: row.started_at ?? undefined,
      sequence: row.sequence,
    }));
}

function calculateCompletion(modules: StudentModule[]) {
  if (modules.length === 0) return 0;
  const completed = modules.filter((m) => m.status === "completed").length;
  return Math.round((completed / modules.length) * 100);
}

export function useStudentData(
  userId: string | null,
  clerkInfo?: ClerkInfo | null,
) {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [modules, setModules] = useState<StudentModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const fetchStudentData = async () => {
      try {
        setLoading(true);
        setError(null);

        if (!clerkInfo?.email || !clerkInfo.name) {
          throw new Error("Missing user profile information");
        }

        const response = await fetch("/api/students/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            clerk_id: userId,
            email: clerkInfo.email,
            name: clerkInfo.name,
          }),
        });

        const payload = (await response.json()) as StudentRecord & {
          error?: string;
        };

        if (!response.ok) {
          throw new Error(payload.error ?? "Failed to load student profile");
        }

        const record = payload;
        let transformedModules: StudentModule[] = [];

        const supabase = createClient();
        const { data: modulesData, error: modulesError } = await supabase
          .from("student_modules")
          .select("*, module:modules(*)")
          .eq("student_id", record.id)
          .order("sequence", { ascending: true });

        if (!modulesError && modulesData && modulesData.length > 0) {
          transformedModules = transformModuleRows(
            modulesData as StudentModuleRow[],
          );
        } else {
          transformedModules = deriveModulesFromRecord(record);
        }

        const completion =
          record.progress_pct && record.progress_pct > 0
            ? record.progress_pct
            : calculateCompletion(transformedModules);

        if (!cancelled) {
          setModules(transformedModules);
          setProfile(mapRecordToProfile(record, completion));
        }
      } catch (err) {
        if (!cancelled) {
          const errorMsg =
            err instanceof Error ? err.message : "Failed to load student data";
          setError(errorMsg);
          console.error("useStudentData error:", err);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchStudentData();

    return () => {
      cancelled = true;
    };
  }, [userId, clerkInfo?.email, clerkInfo?.name]);

  return { profile, modules, loading, error };
}
