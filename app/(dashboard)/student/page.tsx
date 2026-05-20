"use client";

import { AccessToast } from "@/app/components/access-toast";
import { AppHeader } from "@/app/components/layout/app-header";
import { LoadingScreen, PageShell } from "@/app/components/layout/page-shell";
import {
  CardAnimated,
  FadeUp,
  ScrollReveal,
  StaggerGroup,
} from "@/app/components/motion";
import { Alert } from "@/app/components/ui/alert";
import { Badge } from "@/app/components/ui/badge";
import { Button, ButtonLink } from "@/app/components/ui/button";
import { MetricCard } from "@/app/components/ui/metric-card";
import { useClerk, useUser } from "@clerk/nextjs";
import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { quickActions, trainingModules } from "@/lib/student-dashboard-data";
import {
  formatBadgeLabel,
  formatBatchLabel,
  formatTrainerLabel,
  type StudentRecord,
} from "@/lib/student";
import { cn } from "@/lib/cn";

function getDisplayName(
  firstName: string | null | undefined,
  lastName: string | null | undefined,
  username: string | null | undefined,
  email: string | undefined,
) {
  const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();
  if (fullName) return fullName;
  if (username) return username;
  if (email) return email.split("@")[0] ?? "Student";
  return "Student";
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--bg-surface-2)]"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <span
          className="block h-full rounded-full bg-[var(--accent-intelligence)] transition-[width] duration-500 ease-out"
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
      <span className="min-w-[2.5rem] font-mono text-sm font-bold text-[var(--accent-intelligence)]">
        {value}%
      </span>
    </div>
  );
}

export default function StudentDashboardPage() {
  const { isLoaded, user } = useUser();
  const { signOut } = useClerk();
  const [student, setStudent] = useState<StudentRecord | null>(null);
  const [studentLoading, setStudentLoading] = useState(true);
  const [studentError, setStudentError] = useState<string | null>(null);

  const email =
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses[0]?.emailAddress;

  const clerkDisplayName = getDisplayName(
    user?.firstName,
    user?.lastName,
    user?.username,
    email,
  );

  const displayName = student?.name ?? clerkDisplayName;
  const progress = student?.progress_pct ?? 0;
  const badgeLabel = formatBadgeLabel(student?.badge_status);
  const batchLabel = formatBatchLabel(student?.batch);
  const trainerLabel = formatTrainerLabel(student?.trainer_name);

  const stats = useMemo(
    () => [
      {
        label: "TOKENS REMAINING",
        value: student?.tokens_remaining ?? 10,
      },
      {
        label: "MODELS GENERATED",
        value: student?.models_generated ?? 0,
      },
      {
        label: "PRINTS COMPLETED",
        value: student?.prints_completed ?? 0,
      },
      {
        label: "DAYS COMPLETED",
        value: student?.days_completed ?? 0,
      },
    ],
    [student],
  );

  const quickActionsWithMeta = useMemo(
    () =>
      quickActions.map((action) =>
        action.primary
          ? {
              ...action,
              meta: `${student?.tokens_remaining ?? 10} TOKENS`,
            }
          : action,
      ),
    [student?.tokens_remaining],
  );

  useEffect(() => {
    const clerkId = user?.id;
    if (!isLoaded || !clerkId) return;

    let cancelled = false;

    async function syncStudent() {
      setStudentLoading(true);
      setStudentError(null);

      try {
        const response = await fetch("/api/students/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            clerk_id: clerkId,
            email: email ?? "",
            name: clerkDisplayName,
          }),
        });

        const payload = (await response.json()) as StudentRecord & {
          error?: string;
        };

        if (!response.ok) {
          throw new Error(payload.error ?? "Failed to load student profile");
        }

        if (!cancelled) {
          setStudent(payload);
        }
      } catch (error) {
        if (!cancelled) {
          setStudentError(
            error instanceof Error
              ? error.message
              : "Failed to load student profile",
          );
        }
      } finally {
        if (!cancelled) {
          setStudentLoading(false);
        }
      }
    }

    syncStudent();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, user?.id, email, clerkDisplayName]);

  if (!isLoaded || studentLoading) {
    return <LoadingScreen message="Loading dashboard…" />;
  }

  if (studentError) {
    return (
      <PageShell className="flex min-h-[60vh] items-center justify-center">
        <Alert variant="error">{studentError}</Alert>
      </PageShell>
    );
  }

  return (
    <div className="relative min-h-dvh font-[family-name:var(--font-mono)]">
      <Suspense fallback={null}>
        <AccessToast />
      </Suspense>

      <AppHeader
        email={email}
        onSignOut={() => signOut({ redirectUrl: "/sign-in" })}
      />

      <PageShell className="flex flex-col gap-10">
        <FadeUp>
          <article className="card-premium flex flex-col gap-6 p-6 lg:flex-row lg:items-start lg:justify-between">
            <section className="min-w-0 flex-1">
              <h1 className="mb-2 text-2xl font-semibold tracking-tight md:text-3xl">
                {displayName}
              </h1>
              <p className="mb-4 text-[var(--text-sm)] text-[var(--text-body)]">
                {email ?? "—"}
              </p>
              <Badge className="mb-6">{badgeLabel}</Badge>
              <p className="font-mono-label mb-2 text-[10px] text-[var(--text-secondary)]">
                PROGRAM COMPLETION
              </p>
              <ProgressBar value={progress} />
            </section>

            <aside className="flex w-full max-w-[280px] flex-col gap-3 lg:w-auto">
              <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-primary)] p-4">
                <p className="font-mono-label mb-1 text-[10px] text-[var(--text-secondary)]">
                  BATCH
                </p>
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  {batchLabel}
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-primary)] p-4">
                <p className="font-mono-label mb-1 text-[10px] text-[var(--text-secondary)]">
                  TRAINER
                </p>
                <p
                  className={cn(
                    "text-sm font-bold",
                    student?.trainer_name
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)]",
                  )}
                >
                  {trainerLabel}
                </p>
              </div>
            </aside>
          </article>
        </FadeUp>

        <ScrollReveal>
          <section>
            <h2 className="font-mono-label mb-4 text-xs text-[var(--text-primary)]">
              TRAINING MODULES
            </h2>
            <StaggerGroup className="grid list-none grid-cols-2 gap-3 p-0 lg:grid-cols-5 lg:gap-4">
              {trainingModules.map((module) => {
                const unlocked = module.status === "unlocked";
                return (
                  <CardAnimated key={module.day}>
                    <li
                      className={cn(
                        "card-premium flex min-h-[120px] list-none flex-col gap-2 p-4",
                        !unlocked && "opacity-50",
                        unlocked && "border-l-2 border-l-[var(--accent-intelligence)]",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={cn(
                            "text-[11px] font-bold",
                            unlocked
                              ? "text-[var(--accent-intelligence)]"
                              : "text-[var(--text-secondary)]",
                          )}
                        >
                          DAY {String(module.day).padStart(2, "0")}
                        </span>
                        <Badge variant={unlocked ? "cyan" : "muted"}>
                          {unlocked ? "UNLOCKED" : "LOCKED"}
                        </Badge>
                      </div>
                      <h3 className="flex-1 text-[13px] font-bold leading-snug text-[var(--text-primary)]">
                        {module.title}
                      </h3>
                    </li>
                  </CardAnimated>
                );
              })}
            </StaggerGroup>
          </section>
        </ScrollReveal>

        <ScrollReveal delay={0.05}>
          <section>
            <h2 className="font-mono-label mb-4 text-xs text-[var(--text-primary)]">
              QUICK ACTIONS
            </h2>
            <StaggerGroup className="grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-3">
              {quickActionsWithMeta.map((action) => (
                <CardAnimated key={action.title}>
                  <li className="card-premium card-interactive flex list-none flex-col gap-3 p-6">
                    <h3 className="font-mono-label text-xs text-[var(--text-primary)]">
                      {action.title}
                    </h3>
                    <p className="flex-1 text-[var(--text-sm)] text-[var(--text-body)]">
                      {action.description}
                    </p>
                    {action.meta ? (
                      <p className="text-xs font-bold text-[var(--accent-intelligence)]">
                        {action.meta}
                      </p>
                    ) : null}
                    {"href" in action && action.href ? (
                      <ButtonLink href={action.href} variant="outline" size="sm">
                        {action.button}
                      </ButtonLink>
                    ) : (
                      <Button
                        type="button"
                        variant={action.primary ? "outline" : "secondary"}
                        size="sm"
                      >
                        {action.button}
                      </Button>
                    )}
                  </li>
                </CardAnimated>
              ))}
            </StaggerGroup>
          </section>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <section>
            <ul className="grid list-none grid-cols-2 gap-3 p-0 lg:grid-cols-4 lg:gap-4">
              {stats.map((stat) => (
                <li key={stat.label} className="list-none">
                  <MetricCard label={stat.label} value={stat.value} />
                </li>
              ))}
            </ul>
          </section>
        </ScrollReveal>
      </PageShell>
    </div>
  );
}
