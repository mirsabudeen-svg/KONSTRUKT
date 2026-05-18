"use client";

import { Model3DViewer } from "@/app/components/3d-model-viewer";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import {
  GENERATION_PRICING_LABEL,
  GENERATION_TOKEN_COST,
  formatRelativeTime,
  truncatePrompt,
  type AiGenerationRecord,
} from "@/lib/ai-generation";
import type { StudentRecord } from "@/lib/student";

const outlineButtonStyle: CSSProperties = {
  fontFamily: "var(--font-primary)",
  fontWeight: 700,
  fontSize: 12,
  letterSpacing: "0.05em",
  padding: "10px 16px",
  background: "transparent",
  color: "var(--accent-intelligence)",
  border: "2px solid var(--accent-intelligence)",
  borderRadius: "var(--radius-sm)",
  cursor: "pointer",
  textTransform: "uppercase",
};

export default function AiDesignPage() {
  const { isLoaded, user } = useUser();
  const [student, setStudent] = useState<StudentRecord | null>(null);
  const [generations, setGenerations] = useState<AiGenerationRecord[]>([]);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedGeneration = useMemo(
    () => generations.find((generation) => generation.id === selectedId) ?? null,
    [generations, selectedId],
  );

  const previewModelUrl =
    selectedGeneration?.status === "ready" && selectedGeneration.model_url
      ? selectedGeneration.model_url
      : null;

  const email =
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses[0]?.emailAddress;

  const tokensRemaining = student?.tokens_remaining ?? 0;
  const trimmedPrompt = prompt.trim();
  const hasEnoughTokens = tokensRemaining >= GENERATION_TOKEN_COST;
  const promptEmpty = trimmedPrompt.length === 0;

  const validationHint = useMemo(() => {
    if (!hasEnoughTokens) return "Not enough tokens";
    if (promptEmpty) return "Enter a description";
    return null;
  }, [hasEnoughTokens, promptEmpty]);

  const loadData = useCallback(async () => {
    if (!user?.id) return;

    const displayName =
      [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
      user.username ||
      email?.split("@")[0] ||
      "Student";

    const [studentRes, generationsRes] = await Promise.all([
      fetch("/api/students/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clerk_id: user.id,
          email: email ?? "",
          name: displayName,
        }),
      }),
      fetch("/api/ai/generations"),
    ]);

    if (studentRes.ok) {
      setStudent((await studentRes.json()) as StudentRecord);
    }

    if (generationsRes.ok) {
      const payload = (await generationsRes.json()) as {
        generations: AiGenerationRecord[];
      };
      const nextGenerations = payload.generations ?? [];
      setGenerations(nextGenerations);
      setSelectedId((current) => {
        if (current && nextGenerations.some((g) => g.id === current)) {
          return current;
        }
        const latestReady = nextGenerations.find((g) => g.status === "ready");
        return latestReady?.id ?? null;
      });
    }
  }, [user, email]);

  useEffect(() => {
    if (!isLoaded || !user?.id) return;

    let cancelled = false;

    (async () => {
      setPageLoading(true);
      try {
        await loadData();
      } finally {
        if (!cancelled) setPageLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, user?.id, loadData]);

  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user?.id || loading || promptEmpty || !hasEnoughTokens) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/ai/generate-3d", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: trimmedPrompt,
          user_clerk_id: user.id,
        }),
      });

      const payload = (await response.json()) as {
        success: boolean;
        error?: string;
        canRetry?: boolean;
        tokensRefunded?: boolean;
        tokens_remaining?: number;
      };

      if (!response.ok || !payload.success) {
        if (payload.tokens_remaining !== undefined) {
          setStudent((current) =>
            current
              ? { ...current, tokens_remaining: payload.tokens_remaining! }
              : current,
          );
        }

        if (payload.canRetry && payload.tokensRefunded) {
          await loadData();
          throw new Error("Failed to generate. Try again (tokens refunded)");
        }

        const message = payload.error ?? "Generation failed";
        if (message.toLowerCase().includes("unavailable")) {
          throw new Error("Service unavailable");
        }
        throw new Error(message);
      }

      setPrompt("");
      await loadData();
    } catch (generateError) {
      setError(
        generateError instanceof Error
          ? generateError.message
          : "Generation failed",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setError(null);

    try {
      const response = await fetch(`/api/ai/generations/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "Failed to delete");
      }

      setSelectedId((current) => (current === id ? null : current));
      await loadData();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Failed to delete",
      );
    } finally {
      setDeletingId(null);
    }
  }

  if (!isLoaded || pageLoading) {
    return (
      <section
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--bg-primary)",
          fontFamily: "var(--font-primary)",
          color: "var(--text-secondary)",
        }}
      >
        Loading studio…
      </section>
    );
  }

  return (
    <section
      style={{
        minHeight: "100vh",
        background: "var(--bg-primary)",
        fontFamily: "var(--font-primary)",
        padding: "var(--space-8)",
      }}
    >
      <header style={{ marginBottom: "var(--space-8)" }}>
        <Link
          href="/student"
          style={{
            display: "inline-block",
            marginBottom: "var(--space-4)",
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.05em",
            color: "var(--text-secondary)",
          }}
        >
          ← BACK TO DASHBOARD
        </Link>
        <h1
          style={{
            margin: "0 0 8px",
            fontSize: "1.5rem",
            fontWeight: 700,
            color: "var(--text-primary)",
            letterSpacing: "0.02em",
          }}
        >
          AI 3D DESIGN STUDIO
        </h1>
        <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
          Generate 3D models using AI
        </p>
      </header>

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <div className="flex w-full flex-col gap-8 lg:w-[60%]">
        <section
          style={{
            background: "var(--bg-surface-1)",
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-md)",
            padding: "var(--space-6)",
          }}
        >
          <form
            onSubmit={handleGenerate}
            style={{ display: "flex", flexDirection: "column", gap: 16 }}
          >
            <label
              htmlFor="prompt"
              style={{ fontSize: 12, fontWeight: 700, color: "var(--text-primary)" }}
            >
              PROMPT
            </label>
            <textarea
              id="prompt"
              name="prompt"
              rows={4}
              maxLength={500}
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Describe a robot arm, vase, tool, etc..."
              style={{
                width: "100%",
                resize: "vertical",
                padding: 12,
                background: "var(--bg-primary)",
                border: "1px solid var(--border-default)",
                borderRadius: "var(--radius-md)",
                color: "var(--text-primary)",
                fontFamily: "var(--font-primary)",
                fontSize: 14,
                lineHeight: 1.5,
              }}
            />
            <p style={{ margin: 0, fontSize: 12, color: "var(--text-secondary)" }}>
              {GENERATION_PRICING_LABEL}
            </p>
            <p
              style={{
                margin: 0,
                fontSize: 12,
                fontWeight: 700,
                color: "var(--accent-intelligence)",
              }}
            >
              Your tokens: {tokensRemaining} remaining
            </p>

            {validationHint && !loading ? (
              <p style={{ margin: 0, fontSize: 12, color: "var(--accent-mastery)" }}>
                {validationHint}
              </p>
            ) : null}

            {error ? <ErrorAlert message={error} /> : null}

            <button
              type="submit"
              disabled={loading || promptEmpty || !hasEnoughTokens}
              style={{
                ...outlineButtonStyle,
                opacity: loading || promptEmpty || !hasEnoughTokens ? 0.6 : 1,
                cursor:
                  loading || promptEmpty || !hasEnoughTokens
                    ? "not-allowed"
                    : "pointer",
                alignSelf: "flex-start",
              }}
            >
              {loading ? "GENERATING..." : "GENERATE →"}
            </button>

            {loading ? <LoadingIndicator /> : null}
          </form>
        </section>

        <section>
          <h2
            style={{
              margin: "0 0 16px",
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.05em",
              color: "var(--text-primary)",
            }}
          >
            YOUR CREATIONS
          </h2>

          {generations.length === 0 ? (
            <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: 14 }}>
              No models yet. Create your first one!
            </p>
          ) : (
            <ul className="grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2">
              {generations.map((generation) => (
                <GenerationCard
                  key={generation.id}
                  generation={generation}
                  selected={selectedId === generation.id}
                  deleting={deletingId === generation.id}
                  onSelect={() => {
                    if (generation.status === "ready" && generation.model_url) {
                      setSelectedId(generation.id);
                    }
                  }}
                  onDelete={() => handleDelete(generation.id)}
                />
              ))}
            </ul>
          )}
        </section>
        </div>

        <aside
          className="w-full lg:sticky lg:w-[40%]"
          style={{ top: "var(--space-8)", alignSelf: "flex-start" }}
        >
          <div
            style={{
              background: "var(--bg-surface-1)",
              border: "1px solid var(--border-default)",
              borderRadius: "var(--radius-md)",
              padding: "var(--space-6)",
              minHeight: 400,
            }}
          >
            <Model3DViewer modelUrl={previewModelUrl} />

            {previewModelUrl ? (
              <a
                href={previewModelUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  ...outlineButtonStyle,
                  marginTop: 16,
                  textDecoration: "none",
                  display: "inline-block",
                }}
              >
                DOWNLOAD STL
              </a>
            ) : null}

            {selectedGeneration ? (
              <p
                style={{
                  margin: "12px 0 0",
                  fontSize: 12,
                  color: "var(--text-secondary)",
                  lineHeight: 1.4,
                }}
              >
                {truncatePrompt(selectedGeneration.prompt, 120)}
              </p>
            ) : null}
          </div>
        </aside>
      </div>
    </section>
  );
}

function ErrorAlert({ message }: { message: string }) {
  return (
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
      {message}
    </div>
  );
}

function LoadingIndicator() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        color: "var(--text-secondary)",
        fontSize: 13,
      }}
    >
      <span
        className="ai-design-spinner"
        aria-hidden
        style={{
          width: 16,
          height: 16,
          border: "2px solid var(--border-default)",
          borderTopColor: "var(--accent-intelligence)",
          borderRadius: "50%",
        }}
      />
      This may take up to 90 seconds. Please be patient...
    </div>
  );
}

function GenerationCard({
  generation,
  selected,
  deleting,
  onSelect,
  onDelete,
}: {
  generation: AiGenerationRecord;
  selected: boolean;
  deleting: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const isReady = generation.status === "ready";
  const isPending = generation.status === "pending";
  const canPreview = isReady && Boolean(generation.model_url);

  return (
    <li
      onClick={canPreview ? onSelect : undefined}
      onKeyDown={(event) => {
        if (!canPreview) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect();
        }
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      role={canPreview ? "button" : undefined}
      tabIndex={canPreview ? 0 : undefined}
      style={{
        background:
          selected || hovered ? "var(--bg-surface-2)" : "var(--bg-surface-1)",
        border: selected
          ? "1px solid var(--border-emphasis)"
          : hovered
            ? "1px solid var(--border-emphasis)"
            : "1px solid var(--border-default)",
        borderRadius: "var(--radius-md)",
        padding: "var(--space-6)",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        cursor: canPreview ? "pointer" : "default",
        boxShadow: selected ? "0 0 0 1px var(--accent-intelligence)" : undefined,
        transition:
          "background var(--transition-base), border-color var(--transition-base)",
      }}
    >
      <p
        style={{
          margin: 0,
          fontSize: 14,
          color: "var(--text-primary)",
          lineHeight: 1.4,
        }}
      >
        {truncatePrompt(generation.prompt)}
      </p>
      <span
        style={{
          alignSelf: "flex-start",
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: "0.05em",
          padding: "4px 8px",
          borderRadius: "var(--radius-sm)",
          color: isReady ? "var(--accent-intelligence)" : "var(--accent-mastery)",
          border: `1px solid ${
            isReady ? "var(--border-emphasis)" : "rgba(245, 166, 35, 0.4)"
          }`,
          background: isReady
            ? "rgba(0, 229, 204, 0.08)"
            : "rgba(245, 166, 35, 0.08)",
        }}
      >
        {isPending ? "pending" : generation.status}
      </span>
      <p style={{ margin: 0, fontSize: 12, color: "var(--text-secondary)" }}>
        {formatRelativeTime(generation.created_at)}
      </p>
      <div
        style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        {canPreview ? (
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: "0.05em",
              color: "var(--accent-intelligence)",
            }}
          >
            {selected ? "PREVIEWING" : "CLICK TO PREVIEW"}
          </span>
        ) : null}
        {isReady && generation.model_url ? (
          <a
            href={generation.model_url}
            download
            target="_blank"
            rel="noopener noreferrer"
            style={{
              ...outlineButtonStyle,
              textDecoration: "none",
              display: "inline-block",
            }}
          >
            DOWNLOAD
          </a>
        ) : null}
        <button
          type="button"
          onClick={onDelete}
          disabled={deleting}
          style={{
            ...outlineButtonStyle,
            color: "var(--text-secondary)",
            borderColor: "var(--border-default)",
            opacity: deleting ? 0.6 : 1,
            cursor: deleting ? "not-allowed" : "pointer",
          }}
        >
          {deleting ? "DELETING…" : "DELETE"}
        </button>
      </div>
    </li>
  );
}
