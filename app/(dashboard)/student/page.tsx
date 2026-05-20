"use client";

import { useAuth, useUser } from "@clerk/nextjs";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ProfileCard } from "./components/profile-card";
import { ModulesGrid } from "./components/modules-grid";
import { useStudentData } from "./hooks/useStudentData";

function getDisplayName(
  firstName: string | null | undefined,
  lastName: string | null | undefined,
  username: string | null | undefined,
  email: string | undefined,
) {
  const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();
  if (fullName) return fullName;
  if (username) return username;
  if (email) return email.split("@")[0] ?? "Student";
  return "Student";
}

export default function StudentProfilePage() {
  const { userId, isLoaded } = useAuth();
  const { user } = useUser();
  const [mounted, setMounted] = useState(false);

  const email =
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses[0]?.emailAddress ??
    "";

  const clerkInfo = useMemo(
    () => ({
      email,
      name: getDisplayName(
        user?.firstName,
        user?.lastName,
        user?.username,
        email,
      ),
    }),
    [email, user?.firstName, user?.lastName, user?.username],
  );

  const { profile, modules, loading, error } = useStudentData(
    isLoaded ? userId : null,
    clerkInfo,
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isLoaded) {
    return null;
  }

  if (error && !loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050505] text-white">
        <div className="text-center">
          <h1 className="mb-2 text-3xl font-bold">Error Loading Profile</h1>
          <p className="text-slate-400">{error}</p>
        </div>
      </div>
    );
  }

  const completedCount = modules.filter((m) => m.status === "completed").length;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050505] pb-32 font-sans text-slate-200 selection:bg-cyan-500/30">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:32px_32px]" />
      <div className="pointer-events-none absolute top-0 right-0 left-0 h-96 bg-gradient-to-b from-cyan-900/10 to-transparent" />

      <main className="relative z-10 mx-auto max-w-5xl space-y-12 px-4 pt-12 sm:px-6">
        <ProfileCard profile={profile} isLoading={loading} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, type: "spring", stiffness: 300 }}
          className="space-y-6"
        >
          <h2 className="px-2 text-sm font-bold uppercase tracking-widest text-slate-400">
            Current Modules
          </h2>
          <ModulesGrid modules={modules} isLoading={loading} />
        </motion.div>

        {profile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="grid grid-cols-1 gap-6 border-t border-white/5 pt-8 md:grid-cols-2"
          >
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Progress
              </h3>
              <div className="text-5xl font-bold text-cyan-400">
                {profile.programCompletion}%
              </div>
              <p className="text-sm text-slate-400">
                {completedCount} of {modules.length} modules completed
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Token Balance
              </h3>
              <div className="text-5xl font-bold text-green-400">
                {profile.totalTokens - profile.usedTokens}
              </div>
              <p className="text-sm text-slate-400">
                {profile.usedTokens} used of {profile.totalTokens} total
              </p>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
