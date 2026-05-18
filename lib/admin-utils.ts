import "server-only";

import { auth } from "@clerk/nextjs/server";
import type { StudentRole } from "@/lib/student";
import { supabaseAdmin } from "@/lib/supabase-admin";

export type RoleCheckResult = {
  role: StudentRole;
  isAdmin: boolean;
  isTrainer: boolean;
};

async function getRoleFor(clerkId: string): Promise<StudentRole> {
  const { data, error } = await supabaseAdmin
    .from("students")
    .select("role")
    .eq("clerk_id", clerkId)
    .maybeSingle();

  if (error || !data?.role) {
    return "student";
  }

  return data.role as StudentRole;
}

export async function getRoleInfo(clerkId: string): Promise<RoleCheckResult> {
  const role = await getRoleFor(clerkId);
  return {
    role,
    isAdmin: role === "admin",
    isTrainer: role === "trainer",
  };
}

export async function isAdmin(clerkId: string): Promise<boolean> {
  const role = await getRoleFor(clerkId);
  return role === "admin";
}

export async function canManageStudent(
  adminClerkId: string,
  studentClerkId: string,
): Promise<boolean> {
  if (adminClerkId === studentClerkId) return true;

  const role = await getRoleFor(adminClerkId);
  if (role === "admin") return true;

  if (role === "trainer") {
    const { data, error } = await supabaseAdmin
      .from("students")
      .select("trainer_clerk_id, trainer_name")
      .eq("clerk_id", studentClerkId)
      .maybeSingle();

    if (error || !data) return false;
    if ("trainer_clerk_id" in data && data.trainer_clerk_id === adminClerkId) {
      return true;
    }
  }

  return false;
}

export async function requireAdmin() {
  const { userId } = await auth();
  if (!userId) {
    return { allowed: false as const, reason: "unauthenticated", userId: null };
  }

  const role = await getRoleFor(userId);
  if (role !== "admin") {
    return { allowed: false as const, reason: "forbidden", userId };
  }

  return { allowed: true as const, role, userId };
}
