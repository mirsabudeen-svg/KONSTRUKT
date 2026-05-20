"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export type PremiumTab = {
  id: string;
  label: string;
  icon?: ReactNode;
  content: ReactNode;
};

export function PremiumTabs({
  tabs,
  defaultTab,
  className,
}: {
  tabs: PremiumTab[];
  defaultTab?: string;
  className?: string;
}) {
  return (
    <Tabs
      defaultValue={defaultTab ?? tabs[0]?.id}
      className={cn("w-full", className)}
    >
      <TabsList
        variant="line"
        className="h-auto w-full justify-start gap-1 rounded-none border-b border-[var(--border-default)] bg-transparent p-0"
      >
        {tabs.map((tab) => (
          <TabsTrigger
            key={tab.id}
            value={tab.id}
            className={cn(
              "font-mono-label relative rounded-none border-0 bg-transparent px-4 py-3 text-[10px] tracking-widest",
              "text-[var(--text-secondary)] data-[state=active]:text-[var(--accent-intelligence)]",
              "after:bg-[var(--accent-intelligence)]",
            )}
          >
            <span className="flex items-center gap-2">
              {tab.icon}
              {tab.label}
            </span>
          </TabsTrigger>
        ))}
      </TabsList>

      {tabs.map((tab) => (
        <TabsContent key={tab.id} value={tab.id} className="mt-6 outline-none">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
          >
            {tab.content}
          </motion.div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
