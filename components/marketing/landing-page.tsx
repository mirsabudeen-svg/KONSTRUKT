"use client";

import { motion } from "framer-motion";
import { Bot, Box, Cpu, Sparkles } from "lucide-react";
import { useEffect, useRef } from "react";
import { KineticHeadline } from "@/components/marketing/scroll-character";
import { PremiumLink } from "@/components/ui/premium-link";
import { ButtonLink } from "@/app/components/ui/button";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: Box,
    title: "AI 3D Design",
    description: "Generate manufacturable models with Meshy preview quality and token-safe retries.",
  },
  {
    icon: Bot,
    title: "Learning Assistant",
    description: "Context-aware guidance tied to your progress, tokens, and training modules.",
  },
  {
    icon: Cpu,
    title: "Robotics Track",
    description: "Structured 10-day curriculum from safety to final showcase builds.",
  },
  {
    icon: Sparkles,
    title: "Prompt Engineering",
    description: "Engineering-grade prompts validated before you spend tokens in the studio.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.4, 0, 0.2, 1] as const },
  }),
};

export function LandingPage() {
  const featuresRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = featuresRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    let ctx: { revert: () => void } | undefined;

    void import("gsap").then(({ gsap }) => {
      void import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
        gsap.registerPlugin(ScrollTrigger);
        ctx = gsap.context(() => {
          gsap.from(".landing-feature-card", {
            opacity: 0,
            y: 28,
            stagger: 0.1,
            duration: 0.65,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 80%",
            },
          });
        }, el);
      });
    });

    return () => ctx?.revert();
  }, []);

  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 50% -10%, rgba(0,229,204,0.14) 0%, transparent 60%), radial-gradient(ellipse 40% 30% at 80% 20%, rgba(0,229,204,0.06) 0%, transparent 50%)",
        }}
      />

      <section className="relative z-[1] flex min-h-[88dvh] flex-col items-center justify-center px-6 pb-20 pt-24 text-center">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="font-mono-label mb-6 text-[10px] text-[var(--accent-intelligence)]"
        >
          KONSTRUKT PLATFORM
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.05 }}
          className="mb-8 max-w-4xl"
        >
          <h1 className="sr-only">Build the future with AI, 3D, and robotics</h1>
          <KineticHeadline text="BUILD THE FUTURE" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="mb-10 max-w-xl text-[var(--text-sm)] leading-relaxed text-[var(--text-secondary)]"
        >
          Premium training for students — design models, monitor prints, and master
          prompt engineering in one cohesive, investor-ready workspace.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.45 }}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          <ButtonLink href="/sign-up" variant="primary" size="lg">
            CREATE ACCOUNT
          </ButtonLink>
          <ButtonLink href="/sign-in" variant="outline" size="lg">
            SIGN IN
          </ButtonLink>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.38 }}
          className="mt-8 text-[var(--text-xs)] text-[var(--text-muted)]"
        >
          Already have access?{" "}
          <PremiumLink href="/sign-in">Sign in here</PremiumLink>
        </motion.p>

        <span className="font-mono-label mt-16 text-[10px] uppercase text-[var(--text-muted)] opacity-60">
          Scroll to explore
        </span>
      </section>

      <section
        ref={featuresRef}
        className="relative z-[1] mx-auto max-w-6xl px-6 pb-24 pt-8"
      >
        <div className="mb-10 text-center">
          <p className="font-mono-label mb-2 text-[10px] text-[var(--text-secondary)]">
            CAPABILITIES
          </p>
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Everything in one premium flow
          </h2>
        </div>

        <ul className="grid list-none gap-4 p-0 sm:grid-cols-2">
          {features.map((feature, i) => (
            <motion.li
              key={feature.title}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
              className={cn(
                "landing-feature-card card-premium card-interactive flex list-none flex-col gap-4 p-6",
              )}
            >
              <feature.icon
                className="h-5 w-5 text-[var(--accent-intelligence)]"
                aria-hidden
              />
              <h3 className="font-mono-label text-xs text-[var(--text-primary)]">
                {feature.title}
              </h3>
              <p className="text-[var(--text-sm)] leading-relaxed text-[var(--text-secondary)]">
                {feature.description}
              </p>
            </motion.li>
          ))}
        </ul>
      </section>

      <section className="relative z-[1] border-t border-[var(--border-divider)] px-6 py-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
          <h2 className="text-xl font-semibold tracking-tight md:text-2xl">
            Ready to start building?
          </h2>
          <p className="text-[var(--text-sm)] text-[var(--text-secondary)]">
            Join the next cohort and unlock AI design, assistant guidance, and structured
            robotics training.
          </p>
          <ButtonLink href="/sign-up" variant="primary" size="lg">
            GET STARTED →
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
