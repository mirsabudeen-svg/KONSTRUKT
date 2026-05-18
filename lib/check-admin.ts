import "server-only";

import type { StudentRecord } from "@/lib/student";
import { supabaseAdmin } from "@/lib/supabase-admin";

export type AdminAccessResult = {
  isAdmin: boolean;
  user: StudentRecord | null;
};

export async function checkAdminAccess(
  clerkId: string | null | undefined,
): Promise<AdminAccessResult> {
  if (!clerkId) {
    return { isAdmin: false, user: null };
  }

  const { data, error } = await supabaseAdmin
    .from("students")
    .select("*")
    .eq("clerk_id", clerkId)
    .maybeSingle();

  if (error || !data) {
    return { isAdmin: false, user: null };
  }

  const user = data as StudentRecord;
  return {
    isAdmin: user.role === "admin",
    user,
  };
}
