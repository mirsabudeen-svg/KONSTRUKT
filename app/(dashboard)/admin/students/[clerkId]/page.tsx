"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { LoadingScreen, PageHeader } from "@/app/components/layout/page-shell";
import { FadeUp } from "@/app/components/motion";
import { Alert } from "@/app/components/ui/alert";
import { Badge } from "@/app/components/ui/badge";
import { Button, ButtonLink } from "@/app/components/ui/button";
import { MetricCard } from "@/app/components/ui/metric-card";
import { PremiumLink } from "@/components/ui/premium-link";
import {
  formatRelativeTime,
  truncatePrompt,
  type AiGenerationRecord,
} from "@/lib/ai-generation";
import type { StudentRecord } from "@/lib/student";

type ApiResponse = {
  student: StudentRecord;
  generations: AiGenerationRecord[];
};

function formatDate(value: string | undefined | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ProfileField({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string | null | undefined;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="font-mono-label text-[10px] text-[var(--text-secondary)]">
        {label}
      </dt>
      <dd
        className={`m-0 text-[var(--text-sm)] text-[var(--text-primary)] ${mono ? "font-mono text-xs break-all" : ""}`}
      >
        {value || "—"}
      </dd>
    </div>
  );
}

export default function AdminStudentDetailPage() {
  const params = useParams<{ clerkId: string }>();
  const router = useRouter();
  const clerkId = params?.clerkId ?? "";

  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadStudent = useCallback(async () => {
    if (!clerkId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/admin/students/${encodeURIComponent(clerkId)}`,
        { cache: "no-store" },
      );
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(payload.error ?? `Failed (${response.status})`);
      }
      const payload = (await response.json()) as ApiResponse;
      setData(payload);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, [clerkId]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadStudent();
    });
  }, [loadStudent]);

  async function handleResetTokens() {
    if (!data?.student) return;
    if (!window.confirm(`Reset tokens to 10 for ${data.student.email}?`)) return;

    setBusy(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/admin/students/${encodeURIComponent(clerkId)}/reset-tokens`,
        { method: "POST" },
      );
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(payload.error ?? "Failed to reset tokens");
      }
      await loadStudent();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!data?.student) return;
    if (
      !window.confirm(
        `Delete ${data.student.email}? This removes all of their generations and cannot be undone.`,
      )
    ) {
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/admin/students/${encodeURIComponent(clerkId)}`,
        { method: "DELETE" },
      );
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(payload.error ?? "Failed to delete");
      }
      router.push("/admin/students");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed");
      setBusy(false);
    }
  }

  if (loading && !data) {
    return <LoadingScreen message="Loading student…" />;
  }

  if (!data) {
    return (
      <section className="flex flex-col gap-4">
        <Alert variant="error">{error ?? "Student not found."}</Alert>
        <ButtonLink href="/admin/students" variant="outline" size="sm">
          ← BACK TO STUDENTS
        </ButtonLink>
      </section>
    );
  }

  const { student, generations } = data;
  const tokensUsedTotal = generations
    .filter((generation) => generation.status === "ready")
    .reduce((acc, generation) => acc + (generation.tokens_used ?? 0), 0);

  return (
    <section className="flex flex-col gap-8">
      <FadeUp>
        <PageHeader
          eyebrow={
            <PremiumLink href="/admin/students" className="text-[10px]">
              ← BACK TO STUDENTS
            </PremiumLink>
          }
          title={student.name || student.email || "Student"}
          description={student.email ?? undefined}
        />
      </FadeUp>

      {error ? <Alert variant="error">{error}</Alert> : null}

      <ul className="grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 xl:grid-cols-4">
        <li className="list-none">
          <MetricCard
            label="TOKENS REMAINING"
            value={student.tokens_remaining ?? 0}
          />
        </li>
        <li className="list-none">
          <MetricCard
            label="MODELS GENERATED"
            value={student.models_generated ?? 0}
          />
        </li>
        <li className="list-none">
          <MetricCard label="TOKENS SPENT (READY)" value={tokensUsedTotal} />
        </li>
        <li className="list-none">
          <MetricCard
            label="ROLE"
            value={(student.role ?? "student").toUpperCase()}
          />
        </li>
      </ul>

      <article className="card-premium flex flex-col gap-4 p-6">
        <h3 className="font-mono-label m-0 text-xs text-[var(--text-primary)]">
          PROFILE
        </h3>
        <dl className="m-0 grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          <ProfileField label="Batch" value={student.batch} />
          <ProfileField label="Trainer" value={student.trainer_name} />
          <ProfileField label="Badge" value={student.badge_status} />
          <ProfileField
            label="Progress"
            value={`${student.progress_pct ?? 0}%`}
          />
          <ProfileField label="Joined" value={formatDate(student.created_at)} />
          <ProfileField label="Clerk ID" value={student.clerk_id} mono />
        </dl>

        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={handleResetTokens}
          >
            RESET TOKENS TO 10
          </Button>
          <Button variant="danger" size="sm" disabled={busy} onClick={handleDelete}>
            DELETE STUDENT
          </Button>
        </div>
      </article>

      <article className="card-premium flex flex-col gap-4 p-6">
        <h3 className="font-mono-label m-0 text-xs text-[var(--text-primary)]">
          GENERATION HISTORY · {generations.length}
        </h3>

        {generations.length === 0 ? (
          <p className="m-0 text-[var(--text-sm)] text-[var(--text-secondary)]">
            No generations yet.
          </p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {generations.map((generation) => (
              <li
                key={generation.id}
                className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-[var(--border-divider)] bg-[var(--bg-surface-2)] p-4"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <Badge
                    variant={
                      generation.status === "ready" ? "cyan" : "amber"
                    }
                  >
                    {generation.status.toUpperCase()}
                  </Badge>
                  <span className="text-xs text-[var(--text-secondary)]">
                    {formatRelativeTime(generation.created_at)}
                  </span>
                  <span className="text-xs text-[var(--text-secondary)]">
                    {generation.tokens_used} tokens
                  </span>
                  {generation.model_url ? (
                    <a
                      href={generation.model_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono-label text-[10px] text-[var(--accent-intelligence)] hover:underline"
                    >
                      OPEN MODEL
                    </a>
                  ) : null}
                </div>
                <p className="m-0 text-[var(--text-sm)] leading-relaxed text-[var(--text-body)]">
                  {truncatePrompt(generation.prompt, 160)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </article>
    </section>
  );
}
