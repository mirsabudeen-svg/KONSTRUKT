// app/components/prompt-generator-tab.tsx
"use client";

import { useState } from "react";
import { MessageCircle, Zap } from "lucide-react";
import { AIChatWidget } from "./ai-chat-widget";
import { PromptGenerator } from "./prompt-generator";

export function PromptGeneratorTab() {
  const [activeTab, setActiveTab] = useState<"chat" | "generator">("chat");

  return (
    <div className="space-y-4">
      {/* Tab Navigation */}
      <div className="flex gap-2 border-b border-[var(--border-default)]">
        <button
          onClick={() => setActiveTab("chat")}
          className={`px-4 py-3 font-primary font-bold text-sm flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === "chat"
              ? "border-[var(--accent-intelligence)] text-[var(--accent-intelligence)]"
              : "border-transparent text-gray-400 hover:text-white"
          }`}
        >
          <MessageCircle size={16} />
          CHAT WITH AI
        </button>
        <button
          onClick={() => setActiveTab("generator")}
          className={`px-4 py-3 font-primary font-bold text-sm flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === "generator"
              ? "border-[var(--accent-intelligence)] text-[var(--accent-intelligence)]"
              : "border-transparent text-gray-400 hover:text-white"
          }`}
        >
          <Zap size={16} />
          PROMPT GENERATOR
        </button>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === "chat" && (
          <div className="space-y-4">
            {/* Chat Description */}
            <div className="bg-[var(--bg-surface-1)] border border-[var(--border-default)] rounded-lg p-4 text-sm text-gray-400 font-primary">
              <p>
                💬 Ask me anything about your course, progress, modules, tokens,
                or robotics concepts. I have access to your real data!
              </p>
            </div>
            {/* Chat Interface */}
            <div className="h-[600px] rounded-lg overflow-hidden">
              <AIChatWidget />
            </div>
          </div>
        )}

        {activeTab === "generator" && (
          <div className="space-y-4">
            {/* Generator Description */}
            <div className="bg-[var(--bg-surface-1)] border border-[var(--border-default)] rounded-lg p-4 text-sm text-gray-400 font-primary space-y-2">
              <p>
                ⚡ Describe what robotic arm design you want to build, and I'll
                generate an engineering-grade prompt you can use in the AI 3D
                Design Studio.
              </p>
              <p className="text-xs text-gray-500">
                This ensures your design is manufacturable, 3D printable, and
                mechanically sound with proper gripper mechanisms.
              </p>
            </div>
            {/* Generator Interface */}
            <div className="bg-[var(--bg-surface-1)] border border-[var(--border-default)] rounded-lg p-6">
              <PromptGenerator />
            </div>
          </div>
        )}
      </div>

      {/* Quick Tips */}
      <div className="bg-[var(--bg-primary)] border border-[var(--border-default)] rounded-lg p-4 text-xs text-gray-500 font-primary space-y-2">
        <p className="font-bold text-gray-400">💡 TIPS:</p>
        <ul className="space-y-1 ml-2">
          <li>
            • Chat tab: Ask about your profile, modules, progress, or course
            questions
          </li>
          <li>
            • Prompt Generator: Describe your design idea → Get engineering
            prompt → Use in 3D Studio
          </li>
          <li>
            • Generated prompts include gripper specs, 3D print requirements,
            and hardware compatibility
          </li>
          <li>• Always copy generated prompts and use them in AI 3D Studio</li>
        </ul>
      </div>
    </div>
  );
}