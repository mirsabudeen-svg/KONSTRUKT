"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from "react";
import type { StudentRecord } from "@/lib/student";

type SortKey = "name" | "created_at" | "tokens_remaining";

const PAGE_SIZE = 10;

const sortOptions: Array<{ value: SortKey; label: string }> = [
  { value: "name", label: "Name" },
  { value: "created_at", label: "Date Joined" },
  { value: "tokens_remaining", label: "Tokens" },
];

const cellStyle: CSSProperties = {
  padding: "12px 16px",
  fontSize: 13,
  color: "var(--text-body)",
  borderBottom: "1px solid var(--border-divider)",
  whiteSpace: "nowrap",
};

const headerCellStyle: CSSProperties = {
  padding: "12px 16px",
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: "0.05em",
  color: "var(--text-secondary)",
  textAlign: "left",
  background: "var(--bg-surface-2)",
  borderBottom: "1px solid var(--border-default)",
  whiteSpace: "nowrap",
};

const actionButtonStyle: CSSProperties = {
  fontFamily: "var(--font-primary)",
  fontWeight: 700,
  fontSize: 11,
  letterSpacing: "0.05em",
  padding: "6px 10px",
  background: "transparent",
  color: "var(--accent-intelligence)",
  border: "1px solid var(--accent-intelligence)",
  borderRadius: "var(--radius-sm)",
  cursor: "pointer",
  textDecoration: "none",
  whiteSpace: "nowrap",
};

function formatDate(value: string | undefined | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

function deriveStatus(student: StudentRecord) {
  const generated = student.models_generated ?? 0;
  return generated > 0 ? "Active" : "Inactive";
}

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortKey>("created_at");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/students", { cache: "no-store" });
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(payload.error ?? `Failed (${response.status})`);
      }
      const payload = (await response.json()) as { students: StudentRecord[] };
      setStudents(payload.students ?? []);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    let next = students.slice();

    if (term) {
      next = next.filter((student) => {
        return (
          student.email?.toLowerCase().includes(term) ||
          student.name?.toLowerCase().includes(term)
        );
      });
    }

    next.sort((a, b) => {
      if (sort === "name") {
        return (a.name ?? "").localeCompare(b.name ?? "");
      }
      if (sort === "tokens_remaining") {
        return (b.tokens_remaining ?? 0) - (a.tokens_remaining ?? 0);
      }
      const aDate = a.created_at ? new Date(a.created_at).getTime() : 0;
      const bDate = b.created_at ? new Date(b.created_at).getTime() : 0;
      return bDate - aDate;
    });

    return next;
  }, [students, search, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  async function handleResetTokens(student: StudentRecord) {
    if (
      !window.confirm(`Reset tokens to 10 for ${student.email}?`)
    ) {
      return;
    }

    setBusyId(student.clerk_id);
    setError(null);
    try {
      const response = await fetch(
        `/api/admin/students/${encodeURIComponent(student.clerk_id)}/reset-tokens`,
        { method: "POST" },
      );
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(payload.error ?? "Failed to reset tokens");
      }
      await loadStudents();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(student: StudentRecord) {
    if (
      !window.confirm(
        `Delete ${student.email}? This removes all of their generations and cannot be undone.`,
      )
    ) {
      return;
    }

    setBusyId(student.clerk_id);
    setError(null);
    try {
      const response = await fetch(
        `/api/admin/students/${encodeURIComponent(student.clerk_id)}`,
        { method: "DELETE" },
      );
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(payload.error ?? "Failed to delete");
      }
      await loadStudents();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <p
            style={{
              margin: "0 0 4px",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: "var(--text-secondary)",
            }}
          >
            MANAGEMENT
          </p>
          <h2
            style={{
              margin: 0,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.02em",
              color: "var(--text-primary)",
            }}
          >
            STUDENTS · {filtered.length}
          </h2>
        </div>
        <button
          type="button"
          onClick={loadStudents}
          style={{
            ...actionButtonStyle,
            padding: "8px 14px",
          }}
        >
          REFRESH
        </button>
      </header>

      <div
        style={{
          display: "flex",
          gap: 12,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <label
          style={{
            flex: "1 1 240px",
            display: "flex",
            flexDirection: "column",
            gap: 6,
            fontSize: 11,
            color: "var(--text-secondary)",
            fontWeight: 700,
            letterSpacing: "0.05em",
          }}
        >
          SEARCH
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search students by email or name"
            style={{
              padding: "10px 12px",
              background: "var(--bg-surface-1)",
              border: "1px solid var(--border-default)",
              borderRadius: "var(--radius-md)",
              color: "var(--text-primary)",
              fontFamily: "var(--font-primary)",
              fontSize: 13,
            }}
          />
        </label>

        <label
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
            fontSize: 11,
            color: "var(--text-secondary)",
            fontWeight: 700,
            letterSpacing: "0.05em",
          }}
        >
          SORT BY
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            style={{
              padding: "10px 12px",
              background: "var(--bg-surface-1)",
              border: "1px solid var(--border-default)",
              borderRadius: "var(--radius-md)",
              color: "var(--text-primary)",
              fontFamily: "var(--font-primary)",
              fontSize: 13,
              minWidth: 180,
            }}
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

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
        style={{
          background: "var(--bg-surface-1)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-md)",
          overflowX: "auto",
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontFamily: "var(--font-primary)",
            minWidth: 960,
          }}
        >
          <thead>
            <tr>
              <th style={headerCellStyle}>EMAIL</th>
              <th style={headerCellStyle}>NAME</th>
              <th style={headerCellStyle}>BATCH</th>
              <th style={headerCellStyle}>TOKENS</th>
              <th style={headerCellStyle}>MODELS</th>
              <th style={headerCellStyle}>STATUS</th>
              <th style={headerCellStyle}>CREATED</th>
              <th style={{ ...headerCellStyle, textAlign: "right" }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {loading && students.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ ...cellStyle, textAlign: "center" }}>
                  Loading students…
                </td>
              </tr>
            ) : paginated.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ ...cellStyle, textAlign: "center" }}>
                  No students match your search.
                </td>
              </tr>
            ) : (
              paginated.map((student) => {
                const status = deriveStatus(student);
                const isBusy = busyId === student.clerk_id;
                return (
                  <StudentRow
                    key={student.id ?? student.clerk_id}
                    student={student}
                    status={status}
                    isBusy={isBusy}
                    onReset={() => handleResetTokens(student)}
                    onDelete={() => handleDelete(student)}
                  />
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          fontSize: 12,
          color: "var(--text-secondary)",
        }}
      >
        <span>
          Page {currentPage} of {totalPages} · Showing{" "}
          {paginated.length} of {filtered.length}
        </span>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            style={{
              ...actionButtonStyle,
              opacity: currentPage === 1 ? 0.5 : 1,
              cursor: currentPage === 1 ? "not-allowed" : "pointer",
            }}
          >
            ← PREV
          </button>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            style={{
              ...actionButtonStyle,
              opacity: currentPage === totalPages ? 0.5 : 1,
              cursor: currentPage === totalPages ? "not-allowed" : "pointer",
            }}
          >
            NEXT →
          </button>
        </div>
      </div>
    </section>
  );
}

function StudentRow({
  student,
  status,
  isBusy,
  onReset,
  onDelete,
}: {
  student: StudentRecord;
  status: string;
  isBusy: boolean;
  onReset: () => void;
  onDelete: () => void;
}) {
  const [hover, setHover] = useState(false);
  const isActive = status === "Active";

  return (
    <tr
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: hover ? "var(--bg-surface-2)" : "transparent",
        transition: "background var(--transition-fast)",
      }}
    >
      <td style={cellStyle}>
        <Link
          href={`/admin/students/${encodeURIComponent(student.clerk_id)}`}
          style={{
            color: "var(--accent-intelligence)",
            textDecoration: "none",
            fontWeight: 700,
          }}
        >
          {student.email}
        </Link>
      </td>
      <td style={cellStyle}>{student.name || "—"}</td>
      <td style={cellStyle}>{student.batch || "—"}</td>
      <td style={cellStyle}>{student.tokens_remaining ?? 0}</td>
      <td style={cellStyle}>{student.models_generated ?? 0}</td>
      <td style={cellStyle}>
        <span
          style={{
            display: "inline-block",
            padding: "3px 8px",
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.05em",
            borderRadius: "var(--radius-sm)",
            color: isActive
              ? "var(--accent-intelligence)"
              : "var(--text-secondary)",
            background: isActive
              ? "rgba(0, 229, 204, 0.08)"
              : "rgba(255, 255, 255, 0.04)",
            border: `1px solid ${
              isActive ? "var(--border-emphasis)" : "var(--border-default)"
            }`,
          }}
        >
          {status.toUpperCase()}
        </span>
      </td>
      <td style={cellStyle}>{formatDate(student.created_at)}</td>
      <td
        style={{
          ...cellStyle,
          textAlign: "right",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            gap: 8,
            justifyContent: "flex-end",
            flexWrap: "wrap",
          }}
        >
          <Link
            href={`/admin/students/${encodeURIComponent(student.clerk_id)}`}
            style={actionButtonStyle}
          >
            VIEW
          </Link>
          <button
            type="button"
            onClick={onReset}
            disabled={isBusy}
            style={{
              ...actionButtonStyle,
              opacity: isBusy ? 0.5 : 1,
              cursor: isBusy ? "not-allowed" : "pointer",
            }}
          >
            RESET TOKENS
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={isBusy}
            style={{
              ...actionButtonStyle,
              color: "var(--accent-mastery)",
              borderColor: "var(--accent-mastery)",
              opacity: isBusy ? 0.5 : 1,
              cursor: isBusy ? "not-allowed" : "pointer",
            }}
          >
            DELETE
          </button>
        </div>
      </td>
    </tr>
  );
}
