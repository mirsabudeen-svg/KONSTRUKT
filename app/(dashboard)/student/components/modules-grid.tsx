"use client";

import { ModuleCard } from "./module-card";
import type { StudentModule } from "../hooks/useStudentData";
import {
  Code,
  Cpu,
  Printer,
  Settings,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  cpu: Cpu,
  printer: Printer,
  code: Code,
  zap: Zap,
  wrench: Wrench,
  settings: Settings,
};

export interface ModulesGridProps {
  modules: StudentModule[];
  isLoading?: boolean;
}

export function ModulesGrid({ modules, isLoading = false }: ModulesGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-48 animate-pulse rounded-2xl border border-white/5 bg-[#0f1115]/50"
          />
        ))}
      </div>
    );
  }

  if (modules.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-sm text-slate-400">No modules available yet</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {modules.map((module, idx) => (
        <ModuleCard
          key={module.id}
          title={module.title}
          status={module.status}
          progress={module.progress}
          icon={iconMap[module.icon.toLowerCase()] ?? Cpu}
          index={idx}
        />
      ))}
    </div>
  );
}
