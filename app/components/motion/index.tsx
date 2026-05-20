// app/components/motion/index.tsx
"use client";

import { motion, type Variants } from "framer-motion";
import type { MouseEventHandler, ReactNode } from "react";

// Reusable animation variants
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] as const },
  },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] as const },
  },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.1,
    },
  },
};

export const cardVariant: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] as const },
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.3, ease: [0, 0, 0.2, 1] as const },
  },
};

export type FadeUpProps = {
  children: ReactNode;
  delay?: number;
  className?: string;
};

export type StaggerGroupProps = {
  children: ReactNode;
  className?: string;
};

export type CardAnimatedProps = {
  children: ReactNode;
  className?: string;
  onClick?: MouseEventHandler<HTMLDivElement>;
};

export type AnimatedNumberProps = {
  value: number;
};

// Reusable animated components
export const FadeUp = ({
  children,
  delay = 0,
  className = "",
}: FadeUpProps) => (
  <motion.div
    initial="hidden"
    animate="visible"
    variants={fadeUp}
    transition={{ delay }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerGroup = ({ children, className = "" }: StaggerGroupProps) => (
  <motion.div
    initial="hidden"
    animate="visible"
    variants={staggerContainer}
    className={className}
  >
    {children}
  </motion.div>
);

export const CardAnimated = ({
  children,
  className = "",
  onClick,
}: CardAnimatedProps) => (
  <motion.div
    variants={cardVariant}
    whileHover={{ y: -2, transition: { duration: 0.15 } }}
    whileTap={{ scale: 0.98 }}
    className={className}
    onClick={onClick}
  >
    {children}
  </motion.div>
);

export { PageTransition } from "./page-transition";
export { ScrollReveal } from "./scroll-reveal";

export const AnimatedNumber = ({ value }: AnimatedNumberProps) => {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {value}
    </motion.span>
  );
};
