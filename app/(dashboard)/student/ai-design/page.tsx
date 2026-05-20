"use client";

import { Model3DViewer } from "@/app/components/3d-model-viewer";
import { LoadingScreen, PageHeader, PageShell } from "@/app/components/layout/page-shell";
import { FadeUp } from "@/app/components/motion";
import { Alert } from "@/app/components/ui/alert";
import { Button, ButtonLink } from "@/app/components/ui/button";
import { EmptyState } from "@/app/components/ui/empty-state";
import { Textarea } from "@/app/components/ui/input";
import { useUser } from "@clerk/nextjs";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import { cn } from "@/lib/cn";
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
    return <LoadingScreen message="Loading studio…" />;
  }

  return (
    <div className="relative min-h-dvh font-[family-name:var(--font-mono)]">
      <PageShell>
        <FadeUp>
          <PageHeader
            eyebrow="3D GENERATION"
            title="AI 3D Design Studio"
            description="Generate 3D models using AI"
            actions={
              <ButtonLink href="/student" variant="outline" size="sm">
                ← DASHBOARD
              </ButtonLink>
            }
          />
        </FadeUp>

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <div className="flex w-full flex-col gap-8 lg:w-[60%]">
        <section className="card-premium p-6">
          <form
            onSubmit={handleGenerate}
            className="flex flex-col gap-4"
          >
            <Textarea
              id="prompt"
              name="prompt"
              label="PROMPT"
              rows={4}
              maxLength={500}
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Describe a robot arm, vase, tool, etc..."
            />
            <p className="text-[var(--text-sm)] text-[var(--text-secondary)]">
              {GENERATION_PRICING_LABEL}
            </p>
            <p className="text-xs font-bold text-[var(--accent-intelligence)]">
              Your tokens: {tokensRemaining} remaining
            </p>

            {validationHint && !loading ? (
              <p className="text-xs text-[var(--accent-mastery)]">{validationHint}</p>
            ) : null}

            {error ? <Alert variant="error">{error}</Alert> : null}

            <Button
              type="submit"
              disabled={loading || promptEmpty || !hasEnoughTokens}
              className="self-start"
            >
              {loading ? "GENERATING..." : "GENERATE →"}
            </Button>

            {loading ? <LoadingIndicator /> : null}
          </form>
        </section>

        <section>
          <h2 className="font-mono-label mb-4 text-xs text-[var(--text-primary)]">
            YOUR CREATIONS
          </h2>

          {generations.length === 0 ? (
            <EmptyState
              title="No models yet"
              description="Describe your first design and generate a 3D preview."
            />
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

        <aside className="sticky top-8 w-full self-start lg:w-[40%]">
          <div className="card-premium min-h-[400px] p-6">
            <Model3DViewer modelUrl={previewModelUrl} />

            {previewModelUrl ? (
              <a
                href={previewModelUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-label mt-4 inline-flex items-center rounded-[var(--radius-md)] border border-[var(--accent-intelligence)] px-4 py-2 text-xs font-bold text-[var(--accent-intelligence)] transition-colors hover:bg-[var(--accent-intelligence-muted)]"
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
      </PageShell>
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
      className={cn(
        "card-premium flex list-none flex-col gap-3 p-6 transition-colors",
        canPreview && "cursor-pointer",
        (selected || hovered) && "border-[var(--border-emphasis)] shadow-[var(--glow-cyan)]",
        selected && "ring-1 ring-[var(--accent-intelligence)]",
      )}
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
