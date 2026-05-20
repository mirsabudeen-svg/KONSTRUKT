"use client";

import { useUser } from "@clerk/nextjs";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ShinyButton } from "@/components/ui/shiny-button";
import {
  MessageDock,
  type Character,
} from "@/app/components/ui/message-dock-enhanced";
import { KONSTRUKT_AGENTS, type Agent } from "@/lib/agents";

export interface AgentMessage {
  id: string;
  agentId: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const DOCK_MENU_PLACEHOLDER: Character = {
  id: "menu",
  emoji: "📋",
  name: "Menu",
  online: false,
  backgroundColor: "bg-gray-400",
  gradientFrom: "from-gray-500",
  gradientTo: "to-gray-300",
  gradientColors: "#6B7280, #E5E7EB",
  borderColor: "#6B7280",
};

function agentToCharacter(agent: Agent): Character {
  return {
    id: agent.id,
    emoji: agent.emoji,
    name: agent.name,
    online: agent.online,
    backgroundColor: agent.backgroundColor,
    gradientFrom: agent.gradientFrom,
    gradientTo: agent.gradientTo,
    gradientColors: agent.gradientColors,
    borderColor: agent.color,
  };
}

export function AgentDock() {
  const { user } = useUser();
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const characters: Character[] = [
    ...KONSTRUKT_AGENTS.map(agentToCharacter),
    DOCK_MENU_PLACEHOLDER,
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, selectedAgent]);

  const appendAssistantMessage = (
    agentId: string,
    content: string,
    messageId?: string,
  ) => {
    setMessages((prev) => {
      const existingIndex = messageId
        ? prev.findIndex((m) => m.id === messageId)
        : -1;

      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex] = { ...next[existingIndex], content };
        return next;
      }

      return [
        ...prev,
        {
          id: messageId ?? `assistant-${Date.now()}`,
          agentId,
          role: "assistant",
          content,
          timestamp: new Date(),
        },
      ];
    });
  };

  const handleMessageSend = async (
    message: string,
    _character: Character,
    characterIndex: number,
  ) => {
    const agent = KONSTRUKT_AGENTS[characterIndex];

    if (!message.trim() || !agent?.online) return;

    const userMessage: AgentMessage = {
      id: `user-${Date.now()}`,
      agentId: agent.id,
      role: "user",
      content: message,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setSelectedAgent(agent);
    setIsLoading(true);
    setError(null);

    try {
      console.log(`[${agent.name}] Sending message:`, message);

      if (agent.id === "ai-assistant") {
        const response = await fetch(agent.apiRoute, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message }),
        });

        if (!response.ok) {
          const errorData = (await response.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(
            errorData?.error ?? `${agent.name} error: ${response.statusText}`,
          );
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error("No response body");

        const assistantId = `assistant-${Date.now()}`;
        let assistantContent = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          assistantContent += new TextDecoder().decode(value);
          appendAssistantMessage(agent.id, assistantContent, assistantId);
        }

        if (!assistantContent) {
          appendAssistantMessage(agent.id, "No response", assistantId);
        }
      } else if (agent.id === "design-agent") {
        if (!user?.id) {
          throw new Error("Sign in to generate 3D models");
        }

        const response = await fetch(agent.apiRoute, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: message,
            user_clerk_id: user.id,
          }),
        });

        const data = (await response.json()) as {
          success?: boolean;
          error?: string;
          model_url?: string;
          tokens_remaining?: number;
        };

        if (!response.ok || !data.success) {
          throw new Error(data.error ?? `${agent.name} error: ${response.statusText}`);
        }

        const assistantContent = data.model_url
          ? `Model ready: ${data.model_url}${data.tokens_remaining !== undefined ? `\n\nTokens remaining: ${data.tokens_remaining}` : ""}`
          : "Model generated";

        appendAssistantMessage(agent.id, assistantContent);
      } else if (agent.id === "coding-agent") {
        const response = await fetch(agent.apiRoute, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userDescription: message }),
        });

        const data = (await response.json()) as {
          success?: boolean;
          error?: string;
          generatedPrompt?: string;
        };

        if (!response.ok || data.error) {
          throw new Error(data.error ?? `${agent.name} error: ${response.statusText}`);
        }

        appendAssistantMessage(
          agent.id,
          data.generatedPrompt ?? "Prompt generated",
        );
      } else {
        throw new Error(`${agent.name} is not available yet`);
      }

      console.log(`[${agent.name}] Response received`);
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Agent unavailable";
      setError(errorMsg);
      console.error(`[${agent.name}] Error:`, err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCharacterSelect = (character: Character) => {
    const agent = KONSTRUKT_AGENTS.find((a) => a.id === character.id);
    if (agent) {
      setSelectedAgent(agent);
      setError(null);
    }
  };

  const handleDockToggle = (isExpanded: boolean) => {
    if (!isExpanded) {
      setSelectedAgent(null);
      setError(null);
    }
  };

  const agentMessages = selectedAgent
    ? messages.filter((m) => m.agentId === selectedAgent.id)
    : [];

  return (
    <div className="fixed inset-0 pointer-events-none z-40 font-[family-name:var(--font-space-mono)]">
      <AnimatePresence>
        {selectedAgent && (
          <motion.div
            key={selectedAgent.id}
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed bottom-0 left-0 right-0 h-96 max-h-[45vh] pb-16 bg-[var(--bg-surface-1)] border-t-2 pointer-events-auto overflow-hidden flex flex-col"
            style={{
              borderTopColor: selectedAgent.color,
            }}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-default)] bg-[var(--bg-primary)] flex-shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-3xl flex-shrink-0">{selectedAgent.emoji}</span>
                <div className="min-w-0">
                  <h2
                    className="font-bold text-base tracking-wider font-mono truncate"
                    style={{ color: selectedAgent.color }}
                  >
                    {selectedAgent.name.toUpperCase()}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] font-mono truncate">
                    {selectedAgent.description}
                  </p>
                </div>
              </div>
              <ShinyButton
                type="button"
                onClick={() => {
                  setSelectedAgent(null);
                  setError(null);
                }}
                borderColor={selectedAgent.color}
                borderRadius="rounded-full"
                borderSize={1.5}
                glowColor={selectedAgent.color}
                glowSize={10}
                duration={2}
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center"
                aria-label="Close agent"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-[var(--text-muted)]"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </ShinyButton>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3 bg-[var(--bg-primary)]">
              {agentMessages.length === 0 && !isLoading && (
                <div className="h-full flex items-center justify-center text-center">
                  <div className="text-[var(--text-muted)]">
                    <p className="text-xs mb-1">
                      Start a conversation with {selectedAgent.name}
                    </p>
                    <p className="text-xs opacity-70 font-mono">
                      {selectedAgent.role}
                    </p>
                  </div>
                </div>
              )}

              {agentMessages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[70%] px-3 py-2 rounded text-xs font-mono break-words whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-[var(--accent-intelligence)] text-[var(--bg-primary)]"
                        : "bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-default)]"
                    }`}
                  >
                    {msg.content}
                  </div>
                </motion.div>
              ))}

              {isLoading && (
                <motion.div
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="flex justify-start"
                >
                  <div className="text-[var(--text-muted)] text-xs px-3 py-2 font-mono">
                    {selectedAgent.name} is thinking...
                  </div>
                </motion.div>
              )}

              {error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-red-500/20 border border-red-500/50 rounded px-3 py-2 text-xs text-red-400 font-mono"
                >
                  {error}
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-auto">
        <MessageDock
          characters={characters}
          onMessageSend={handleMessageSend}
          onCharacterSelect={handleCharacterSelect}
          onDockToggle={handleDockToggle}
          expandedWidth={420}
          placeholder={(name) => `Ask ${name}...`}
          theme="dark"
          enableAnimations={true}
          closeOnSend={false}
          autoFocus={true}
          position="bottom"
          showSparkleButton={true}
          showMenuButton={true}
          useShinyButtons={true}
        />
      </div>
    </div>
  );
}
