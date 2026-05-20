"use client";

import { motion } from "framer-motion";
import { ProgressBar } from "./progress-bar";
import type { StudentProfile } from "../hooks/useStudentData";

export interface ProfileCardProps {
  profile: StudentProfile | null;
  isLoading?: boolean;
}

export function ProfileCard({ profile, isLoading = false }: ProfileCardProps) {
  if (isLoading || !profile) {
    return (
      <div className="h-64 animate-pulse rounded-3xl border border-white/5 bg-[#0f1115]/80 p-8 backdrop-blur-xl sm:p-10" />
    );
  }

  const initials = profile.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="group relative overflow-hidden rounded-3xl border border-white/5 bg-[#0f1115]/80 p-8 shadow-2xl backdrop-blur-xl sm:p-10"
    >
      <div className="pointer-events-none absolute -inset-1 bg-gradient-to-r from-cyan-500/0 via-cyan-500/10 to-cyan-500/0 opacity-0 blur-xl transition-opacity duration-700 group-hover:opacity-100" />

      <div className="relative z-10 mb-12 flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
        <div className="flex w-full flex-col items-start gap-6 sm:flex-row sm:items-center md:w-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
            className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-800 to-slate-900 shadow-inner"
          >
            <div className="text-3xl font-bold text-cyan-400">{initials}</div>
            <div className="animate-scan absolute inset-0 h-full w-full bg-gradient-to-b from-transparent via-cyan-500/20 to-transparent" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-3"
          >
            <div>
              <h1 className="text-4xl font-bold tracking-tight text-white capitalize sm:text-5xl">
                {profile.name.toLowerCase()}
              </h1>
              <p className="mt-1 text-sm text-slate-400">{profile.email}</p>
            </div>
            <div className="inline-flex items-center rounded-full border border-cyan-800/50 bg-cyan-950/50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
              Future Kontraktor
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex w-full flex-shrink-0 gap-4 md:w-auto"
        >
          <div className="flex-1 rounded-2xl border border-white/5 bg-[#050505] p-4 md:w-36">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Batch
            </p>
            <p className="text-sm font-semibold text-slate-200">
              {profile.batch}
            </p>
          </div>
          <div className="flex-1 rounded-2xl border border-white/5 bg-[#050505] p-4 md:w-36">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Trainer
            </p>
            <p className="text-sm font-semibold italic text-slate-400">
              {profile.trainer?.name || "Not Assigned"}
            </p>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="relative z-10"
      >
        <ProgressBar
          percentage={profile.programCompletion}
          label="Program Completion"
          showLabel={true}
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="relative z-10 mt-8 flex gap-8 border-t border-white/5 pt-8"
      >
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Total Tokens
          </p>
          <p className="font-mono text-lg font-bold text-white">
            {profile.totalTokens}
          </p>
        </div>
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Used
          </p>
          <p className="font-mono text-lg font-bold text-cyan-400">
            {profile.usedTokens}
          </p>
        </div>
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Remaining
          </p>
          <p className="font-mono text-lg font-bold text-green-400">
            {profile.totalTokens - profile.usedTokens}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
