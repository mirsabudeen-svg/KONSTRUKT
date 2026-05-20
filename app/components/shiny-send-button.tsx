"use client";

import { ShinyButton } from "@/components/ui/shiny-button";
import { motion } from "framer-motion";

export interface ShinySendButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isLoading?: boolean;
}

export function ShinySendButton({
  onClick,
  disabled = false,
  isLoading = false,
}: ShinySendButtonProps) {
  return (
    <motion.div
      whileHover={!disabled ? { scale: 1.1 } : {}}
      whileTap={!disabled ? { scale: 0.9 } : {}}
    >
      <ShinyButton
        onClick={onClick}
        disabled={disabled || isLoading}
        borderColor="#00FFC0"
        borderRadius="rounded-full"
        borderSize={1.5}
        glowColor="#00FFC0"
        glowSize={16}
        duration={1.5}
        className="flex h-10 w-10 items-center justify-center border border-[#00FFC0] bg-black transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? (
          <motion.svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-[#00FFC0]"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          >
            <circle cx="12" cy="12" r="1" fill="currentColor" />
            <circle cx="19" cy="5" r="1" fill="currentColor" />
            <circle cx="5" cy="19" r="1" fill="currentColor" />
          </motion.svg>
        ) : (
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-[#00FFC0]"
          >
            <path d="m22 2-7 20-4-9-9-4z" />
            <path d="M22 2 11 13" />
          </svg>
        )}
      </ShinyButton>
    </motion.div>
  );
}
