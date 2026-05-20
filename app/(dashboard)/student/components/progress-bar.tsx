"use client";

import { motion } from "framer-motion";

export interface ProgressBarProps {
  percentage: number;
  label: string;
  showLabel?: boolean;
}

export function ProgressBar({
  percentage,
  label,
  showLabel = true,
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, percentage));

  return (
    <div className="w-full space-y-3">
      {showLabel && (
        <div className="flex items-end justify-between">
          <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
            {label}
          </span>
          <motion.span
            key={clamped}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-mono text-lg font-bold text-[var(--accent-intelligence)]"
          >
            {clamped}%
          </motion.span>
        </div>
      )}
      <div className="h-2.5 w-full overflow-hidden rounded-full border border-white/5 bg-[#050505] shadow-inner">
        <motion.div
          className="relative h-full rounded-full bg-gradient-to-r from-[var(--accent-intelligence)] to-cyan-400"
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{
            type: "spring",
            stiffness: 100,
            damping: 20,
            delay: 0.3,
          }}
        >
          <div className="absolute top-0 right-0 bottom-0 w-4 bg-white/30 blur-[2px]" />
        </motion.div>
      </div>
    </div>
  );
}
