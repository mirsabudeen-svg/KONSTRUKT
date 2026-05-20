"use client";

import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";
import type React from "react";

export interface ShinyButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  borderColor?: string;
  borderRadius?: string;
  borderSize?: number;
  glowColor?: string;
  glowSize?: number;
  duration?: number;
}

export function ShinyButton({
  children,
  className,
  disabled,
  style,
  borderColor = "#00FFC0",
  borderRadius = "rounded-full",
  borderSize = 2,
  glowColor = "#00FFC0",
  glowSize = 12,
  duration = 2,
  ...props
}: ShinyButtonProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <button
      type="button"
      disabled={disabled}
      className={cn(
        "group relative inline-flex items-center justify-center overflow-hidden transition-transform active:scale-95 disabled:opacity-40 disabled:pointer-events-none",
        borderRadius,
        className,
      )}
      style={{
        padding: borderSize,
        boxShadow: `0 0 ${glowSize}px ${glowColor}44, inset 0 0 12px ${glowColor}12`,
        ...style,
      }}
      {...props}
    >
      {!shouldReduceMotion && (
        <motion.span
          aria-hidden
          className={cn("absolute inset-0", borderRadius)}
          style={{
            background: `conic-gradient(from 0deg, transparent, ${borderColor}, ${glowColor}, transparent, ${borderColor}, transparent)`,
          }}
          animate={{ rotate: 360 }}
          transition={{ duration, repeat: Infinity, ease: "linear" }}
        />
      )}

      <span
        className={cn(
          "relative z-10 flex h-full w-full items-center justify-center bg-[rgba(8,12,20,0.94)]",
          borderRadius,
          shouldReduceMotion && "border",
        )}
        style={
          shouldReduceMotion
            ? { borderColor, borderWidth: borderSize }
            : undefined
        }
      >
        {children}
      </span>

      {!shouldReduceMotion && (
        <motion.span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100",
            borderRadius,
          )}
          style={{
            boxShadow: `inset 0 0 20px ${glowColor}25`,
          }}
        />
      )}
    </button>
  );
}
