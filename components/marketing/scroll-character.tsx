"use client";

import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";

type ScrollCharacterProps = {
  char: string;
  index: number;
  centerIndex: number;
  scrollYProgress: MotionValue<number>;
  className?: string;
};

/** Adapted from Skiper UI scroll typography (skiper31 CharacterV1), themed for KONSTRUKT */
export function ScrollCharacter({
  char,
  index,
  centerIndex,
  scrollYProgress,
  className,
}: ScrollCharacterProps) {
  const isSpace = char === " ";
  const distanceFromCenter = index - centerIndex;

  const x = useTransform(
    scrollYProgress,
    [0, 0.45],
    [distanceFromCenter * 42, 0],
  );
  const rotateX = useTransform(
    scrollYProgress,
    [0, 0.45],
    [distanceFromCenter * 28, 0],
  );

  return (
    <motion.span
      className={cn(
        "inline-block text-[var(--accent-intelligence)]",
        isSpace && "w-[0.35em]",
        className,
      )}
      style={{ x, rotateX }}
      aria-hidden={isSpace}
    >
      {isSpace ? "\u00A0" : char}
    </motion.span>
  );
}

export function KineticHeadline({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const characters = text.split("");
  const centerIndex = Math.floor(characters.length / 2);

  return (
    <div
      ref={ref}
      className={cn(
        "w-full text-center text-4xl font-semibold uppercase tracking-tighter md:text-6xl lg:text-7xl",
        className,
      )}
      style={{ perspective: 520 }}
      aria-label={text}
    >
      {characters.map((char, index) => (
        <ScrollCharacter
          key={`${char}-${index}`}
          char={char}
          index={index}
          centerIndex={centerIndex}
          scrollYProgress={scrollYProgress}
        />
      ))}
    </div>
  );
}
