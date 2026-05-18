export type StudentRole = "student" | "trainer" | "admin";

export type StudentRecord = {
  id: string;
  clerk_id: string;
  email: string;
  name: string;
  tokens_remaining: number;
  badge_status: string;
  batch: string | null;
  trainer_name: string | null;
  progress_pct: number;
  role?: StudentRole | null;
  models_generated?: number | null;
  prints_completed?: number | null;
  days_completed?: number | null;
  created_at?: string;
  updated_at?: string;
};

export function formatBatchLabel(batch: string | null | undefined) {
  if (!batch) return "BATCH 01";
  const trimmed = batch.trim();
  if (/^batch\s/i.test(trimmed)) return trimmed.toUpperCase();
  return `BATCH ${trimmed.toUpperCase()}`;
}

export function formatTrainerLabel(trainerName: string | null | undefined) {
  if (!trainerName?.trim()) return "NOT ASSIGNED";
  return trainerName.toUpperCase();
}

export function formatBadgeLabel(badgeStatus: string | null | undefined) {
  if (!badgeStatus?.trim()) return "FUTURE KONTRAKTOR";
  return badgeStatus.toUpperCase();
}
