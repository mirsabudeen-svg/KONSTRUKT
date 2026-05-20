"use client";

import { ShinyButton } from "@/components/ui/shiny-button";
import { motion } from "framer-motion";
import type { Agent } from "@/lib/agents";

export interface AgentDockButtonProps {
  agent: Agent;
  isSelected: boolean;
  isOnline: boolean;
  onClick: () => void;
  className?: string;
}

function getBorderColor(agent: Agent) {
  switch (agent.id) {
    case "ai-assistant":
      return "#00FFC0";
    case "design-agent":
      return "#C084FC";
    case "coding-agent":
      return "#4ADE80";
    case "sparkle":
      return "#A78BFA";
    default:
      return agent.color;
  }
}

export function AgentDockButton({
  agent,
  isSelected,
  isOnline,
  onClick,
  className = "",
}: AgentDockButtonProps) {
  const borderColor = getBorderColor(agent);

  return (
    <motion.div
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      className={className}
    >
      <ShinyButton
        onClick={onClick}
        borderColor={borderColor}
        borderRadius="rounded-full"
        borderSize={2}
        glowColor={borderColor}
        glowSize={20}
        duration={2}
        className={`
          relative flex h-12 w-12 items-center justify-center text-xl
          transition-all duration-300
          ${isSelected ? "ring-2 ring-white/30" : ""}
        `}
        style={{
          boxShadow: isSelected ? `0 0 16px ${borderColor}40` : undefined,
        }}
      >
        <span className="relative z-10">{agent.emoji}</span>

        {isOnline && (
          <motion.div
            className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 500,
              damping: 30,
              delay: 0.3,
            }}
          />
        )}
      </ShinyButton>
    </motion.div>
  );
}
