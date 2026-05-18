"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useState,
  type CSSProperties,
} from "react";
import {
  formatRelativeTime,
  truncatePrompt,
  type AiGenerationRecord,
} from "@/lib/ai-generation";
import type { StudentRecord } from "@/lib/student";

const outlineButton: CSSProperties = {
  fontFamily: "var(--font-primary)",
  fontWeight: 700,
  fontSize: 12,
  letterSpacing: "0.05em",
  padding: "8px 14px",
  background: "transparent",
  color: "var(--accent-intelligence)",
  border: "1px solid var(--accent-intelligence)",
  borderRadius: "var(--radius-sm)",
  cursor: "pointer",
  textDecoration: "none",
};

const dangerButton: CSSProperties = {
  ...outlineButton,
  color: "var(--accent-mastery)",
  borderColor: "var(--accent-mastery)",
};

const statBox: CSSProperties = {
  background: "var(--bg-surface-1)",
  border: "1px solid var(--border-default)",
  borderRadius: "var(--radius-md)",
  padding: "var(--space-6)",
  display: "flex",
  flexDirection: "column",
  gap: 8,
};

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
    loadStudent();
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
    return (
      <section style={{ color: "var(--text-secondary)", fontSize: 14 }}>
        Loading student…
      </section>
    );
  }

  if (!data) {
    return (
      <section style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div
          role="alert"
          style={{
            padding: 12,
            borderRadius: "var(--radius-md)",
            border: "1px solid rgba(255, 68, 68, 0.4)",
            background: "rgba(255, 68, 68, 0.1)",
            color: "#ff6b6b",
            fontSize: 13,
          }}
        >
          {error ?? "Student not found."}
        </div>
        <Link href="/admin/students" style={outlineButton}>
          ← BACK TO STUDENTS
        </Link>
      </section>
    );
  }

  const { student, generations } = data;
  const tokensUsedTotal = generations
    .filter((generation) => generation.status === "ready")
    .reduce((acc, generation) => acc + (generation.tokens_used ?? 0), 0);

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-8)" }}>
      <header style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <Link
          href="/admin/students"
          style={{
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.05em",
            color: "var(--text-secondary)",
            textDecoration: "none",
          }}
        >
          ← BACK TO STUDENTS
        </Link>
        <h2
          style={{
            margin: 0,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.02em",
            color: "var(--text-primary)",
          }}
        >
          {student.name || student.email}
        </h2>
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 13 }}>
          {student.email}
        </p>
      </header>

      {error ? (
        <div
          role="alert"
          style={{
            padding: 12,
            borderRadius: "var(--radius-md)",
            border: "1px solid rgba(255, 68, 68, 0.4)",
            background: "rgba(255, 68, 68, 0.1)",
            color: "#ff6b6b",
            fontSize: 13,
          }}
        >
          {error}
        </div>
      ) : null}

      <div
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        style={{ margin: 0 }}
      >
        <div style={statBox}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.05em",
              color: "var(--text-secondary)",
            }}
          >
            TOKENS REMAINING
          </span>
          <span
            style={{
              fontSize: 32,
              fontWeight: 700,
              color: "var(--accent-intelligence)",
            }}
          >
            {student.tokens_remaining ?? 0}
          </span>
        </div>
        <div style={statBox}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.05em",
              color: "var(--text-secondary)",
            }}
          >
            MODELS GENERATED
          </span>
          <span
            style={{
              fontSize: 32,
              fontWeight: 700,
              color: "var(--accent-intelligence)",
            }}
          >
            {student.models_generated ?? 0}
          </span>
        </div>
        <div style={statBox}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.05em",
              color: "var(--text-secondary)",
            }}
          >
            TOKENS SPENT (READY)
          </span>
          <span
            style={{
              fontSize: 32,
              fontWeight: 700,
              color: "var(--accent-intelligence)",
            }}
          >
            {tokensUsedTotal}
          </span>
        </div>
        <div style={statBox}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.05em",
              color: "var(--text-secondary)",
            }}
          >
            ROLE
          </span>
          <span
            style={{
              fontSize: 20,
              fontWeight: 700,
              color: "var(--text-primary)",
              textTransform: "uppercase",
            }}
          >
            {student.role ?? "student"}
          </span>
        </div>
      </div>

      <div
        style={{
          background: "var(--bg-surface-1)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-md)",
          padding: "var(--space-6)",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <h3
          style={{
            margin: 0,
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: "0.05em",
            color: "var(--text-primary)",
          }}
        >
          PROFILE
        </h3>
        <dl
          style={{
            margin: 0,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 16,
            fontSize: 13,
          }}
        >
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

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={handleResetTokens}
            disabled={busy}
            style={{
              ...outlineButton,
              opacity: busy ? 0.5 : 1,
              cursor: busy ? "not-allowed" : "pointer",
            }}
          >
            RESET TOKENS TO 10
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={busy}
            style={{
              ...dangerButton,
              opacity: busy ? 0.5 : 1,
              cursor: busy ? "not-allowed" : "pointer",
            }}
          >
            DELETE STUDENT
          </button>
        </div>
      </div>

      <div
        style={{
          background: "var(--bg-surface-1)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-md)",
          padding: "var(--space-6)",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <h3
          style={{
            margin: 0,
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: "0.05em",
            color: "var(--text-primary)",
          }}
        >
          GENERATION HISTORY · {generations.length}
        </h3>

        {generations.length === 0 ? (
          <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 13 }}>
            No generations yet.
          </p>
        ) : (
          <ul
            style={{
              listStyle: "none",
              margin: 0,
              padding: 0,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            {generations.map((generation) => (
              <li
                key={generation.id}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  padding: 12,
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border-divider)",
                  background: "var(--bg-surface-2)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: "0.05em",
                      padding: "3px 8px",
                      borderRadius: "var(--radius-sm)",
                      color:
                        generation.status === "ready"
                          ? "var(--accent-intelligence)"
                          : "var(--accent-mastery)",
                      border: `1px solid ${
                        generation.status === "ready"
                          ? "var(--border-emphasis)"
                          : "rgba(245, 166, 35, 0.4)"
                      }`,
                      background:
                        generation.status === "ready"
                          ? "rgba(0, 229, 204, 0.08)"
                          : "rgba(245, 166, 35, 0.08)",
                    }}
                  >
                    {generation.status.toUpperCase()}
                  </span>
                  <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                    {formatRelativeTime(generation.created_at)}
                  </span>
                  <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                    {generation.tokens_used} tokens
                  </span>
                  {generation.model_url ? (
                    <a
                      href={generation.model_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        ...outlineButton,
                        padding: "4px 10px",
                        fontSize: 11,
                      }}
                    >
                      OPEN MODEL
                    </a>
                  ) : null}
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: 13,
                    color: "var(--text-body)",
                    lineHeight: 1.4,
                  }}
                >
                  {truncatePrompt(generation.prompt, 160)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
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
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <dt
        style={{
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: "0.05em",
          color: "var(--text-secondary)",
        }}
      >
        {label.toUpperCase()}
      </dt>
      <dd
        style={{
          margin: 0,
          color: "var(--text-primary)",
          fontFamily: "var(--font-primary)",
          fontSize: mono ? 12 : 13,
          wordBreak: "break-word",
        }}
      >
        {value || "—"}
      </dd>
    </div>
  );
}
