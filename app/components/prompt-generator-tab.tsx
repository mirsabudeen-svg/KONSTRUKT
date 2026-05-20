"use client";

import { MessageCircle, Zap } from "lucide-react";
import { AIChatWidget } from "./ai-chat-widget";
import { PromptGenerator } from "./prompt-generator";
import { PremiumTabs } from "@/app/components/ui/premium-tabs";

function InfoPanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="card-premium rounded-[var(--radius-lg)] p-4 text-[var(--text-sm)] leading-relaxed text-[var(--text-secondary)]">
      {children}
    </div>
  );
}

export function PromptGeneratorTab() {
  return (
    <PremiumTabs
      defaultTab="chat"
      tabs={[
        {
          id: "chat",
          label: "CHAT WITH AI",
          icon: <MessageCircle size={14} aria-hidden />,
          content: (
            <div className="space-y-4">
              <InfoPanel>
                Ask about your course, progress, modules, tokens, or robotics concepts.
                Responses use your live student data.
              </InfoPanel>
              <div className="h-[min(600px,70dvh)] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-default)]">
                <AIChatWidget />
              </div>
            </div>
          ),
        },
        {
          id: "generator",
          label: "PROMPT GENERATOR",
          icon: <Zap size={14} aria-hidden />,
          content: (
            <div className="space-y-4">
              <InfoPanel>
                <p>
                  Describe the robotic arm you want to build. We generate an
                  engineering-grade prompt for the AI 3D Design Studio.
                </p>
                <p className="mt-2 text-[var(--text-xs)] text-[var(--text-muted)]">
                  Validated for manufacturability, 3D printability, and gripper specs.
                </p>
              </InfoPanel>
              <div className="card-premium p-6">
                <PromptGenerator />
              </div>
            </div>
          ),
        },
      ]}
    />
  );
}
