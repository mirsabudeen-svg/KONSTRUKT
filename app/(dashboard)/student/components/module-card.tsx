"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

export interface ModuleCardProps {
  title: string;
  status: "locked" | "in_progress" | "completed";
  progress: number;
  icon: LucideIcon;
  index?: number;
}

export function ModuleCard({
  title,
  status,
  progress,
  icon: Icon,
  index = 0,
}: ModuleCardProps) {
  const getStatusConfig = () => {
    switch (status) {
      case "completed":
        return {
          badge: "DONE",
          badgeClass: "text-green-400 bg-green-400/10",
          iconColor: "text-green-400",
          progressColor: "bg-green-500",
        };
      case "locked":
        return {
          badge: "LOCKED",
          badgeClass: "text-slate-500 bg-slate-800",
          iconColor: "text-slate-600",
          progressColor: "bg-slate-700",
        };
      case "in_progress":
        return {
          badge: "ACTIVE",
          badgeClass:
            "text-[var(--accent-intelligence)] bg-cyan-400/10 border border-cyan-400/20",
          iconColor: "text-[var(--accent-intelligence)]",
          progressColor: "bg-[var(--accent-intelligence)]",
        };
    }
  };

  const config = getStatusConfig();
  const isLocked = status === "locked";
  const clampedProgress = Math.min(100, Math.max(0, progress));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 30,
        delay: index * 0.1,
      }}
      whileHover={!isLocked ? { y: -4, scale: 1.02 } : {}}
      className={`cursor-pointer rounded-2xl border border-white/5 bg-[#0f1115]/50 p-6 backdrop-blur-md transition-all ${
        !isLocked ? "hover:bg-[#15181e]" : "opacity-60"
      }`}
    >
      <div className="mb-4 flex items-start justify-between">
        <div
          className={`rounded-xl border border-white/5 bg-black p-3 ${config.iconColor}`}
        >
          <Icon size={20} />
        </div>

        <span
          className={`rounded-full border border-transparent px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${config.badgeClass}`}
        >
          {config.badge}
        </span>
      </div>

      <h3
        className={`mb-4 text-sm font-semibold ${isLocked ? "text-slate-500" : "text-slate-200"}`}
      >
        {title}
      </h3>

      <div className="flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black">
          <motion.div
            className={`h-full rounded-full ${config.progressColor}`}
            initial={{ width: 0 }}
            animate={{ width: `${clampedProgress}%` }}
            transition={{
              type: "spring",
              stiffness: 150,
              damping: 25,
              delay: index * 0.1 + 0.2,
            }}
          />
        </div>
        <span className="min-w-fit font-mono text-xs text-slate-400">
          {clampedProgress}%
        </span>
      </div>
    </motion.div>
  );
}
