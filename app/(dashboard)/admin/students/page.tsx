"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { PageHeader } from "@/app/components/layout/page-shell";
import { Alert } from "@/app/components/ui/alert";
import { Badge } from "@/app/components/ui/badge";
import { Button, ButtonLink } from "@/app/components/ui/button";
import {
  DataTable,
  DataTableBody,
  DataTableCell,
  DataTableHead,
  DataTableHeaderCell,
  DataTableRow,
} from "@/app/components/ui/data-table";
import { Input, Select } from "@/app/components/ui/input";
import type { StudentRecord } from "@/lib/student";

type SortKey = "name" | "created_at" | "tokens_remaining";

const PAGE_SIZE = 10;

const sortOptions: Array<{ value: SortKey; label: string }> = [
  { value: "name", label: "Name" },
  { value: "created_at", label: "Date Joined" },
  { value: "tokens_remaining", label: "Tokens" },
];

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
    queueMicrotask(() => {
      void loadStudents();
    });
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
    if (page > totalPages) {
      queueMicrotask(() => {
        setPage(totalPages);
      });
    }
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
    <section className="flex flex-col gap-6">
      <PageHeader
        eyebrow="MANAGEMENT"
        title={`Students · ${filtered.length}`}
        actions={
          <Button variant="outline" size="sm" onClick={loadStudents}>
            REFRESH
          </Button>
        }
      />

      <div className="flex flex-wrap items-end gap-4">
        <Input
          label="SEARCH"
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search by email or name"
          className="min-w-[240px] flex-1"
        />
        <Select
          label="SORT BY"
          value={sort}
          onChange={(event) => setSort(event.target.value as SortKey)}
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      {error ? <Alert variant="error">{error}</Alert> : null}

      <DataTable>
        <DataTableHead>
          <tr>
            <DataTableHeaderCell>EMAIL</DataTableHeaderCell>
            <DataTableHeaderCell>NAME</DataTableHeaderCell>
            <DataTableHeaderCell>BATCH</DataTableHeaderCell>
            <DataTableHeaderCell>TOKENS</DataTableHeaderCell>
            <DataTableHeaderCell>MODELS</DataTableHeaderCell>
            <DataTableHeaderCell>STATUS</DataTableHeaderCell>
            <DataTableHeaderCell>CREATED</DataTableHeaderCell>
            <DataTableHeaderCell className="text-right">ACTIONS</DataTableHeaderCell>
          </tr>
        </DataTableHead>
        <DataTableBody>
          {loading && students.length === 0 ? (
            <tr>
              <DataTableCell colSpan={8} className="text-center">
                Loading students…
              </DataTableCell>
            </tr>
          ) : paginated.length === 0 ? (
            <tr>
              <DataTableCell colSpan={8} className="text-center">
                No students match your search.
              </DataTableCell>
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
        </DataTableBody>
      </DataTable>

      <div className="flex flex-wrap items-center justify-between gap-3 text-[var(--text-sm)] text-[var(--text-secondary)]">
        <span>
          Page {currentPage} of {totalPages} · Showing {paginated.length} of{" "}
          {filtered.length}
        </span>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ← PREV
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            NEXT →
          </Button>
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
  const isActive = status === "Active";

  return (
    <DataTableRow>
      <DataTableCell>
        <Link
          href={`/admin/students/${encodeURIComponent(student.clerk_id)}`}
          className="font-bold text-[var(--accent-intelligence)]"
        >
          {student.email}
        </Link>
      </DataTableCell>
      <DataTableCell>{student.name || "—"}</DataTableCell>
      <DataTableCell>{student.batch || "—"}</DataTableCell>
      <DataTableCell>{student.tokens_remaining ?? 0}</DataTableCell>
      <DataTableCell>{student.models_generated ?? 0}</DataTableCell>
      <DataTableCell>
        <Badge variant={isActive ? "cyan" : "muted"}>{status.toUpperCase()}</Badge>
      </DataTableCell>
      <DataTableCell>{formatDate(student.created_at)}</DataTableCell>
      <DataTableCell className="text-right">
        <div className="inline-flex flex-wrap justify-end gap-2">
          <ButtonLink
            href={`/admin/students/${encodeURIComponent(student.clerk_id)}`}
            variant="outline"
            size="sm"
          >
            VIEW
          </ButtonLink>
          <Button
            variant="outline"
            size="sm"
            disabled={isBusy}
            onClick={onReset}
          >
            RESET TOKENS
          </Button>
          <Button
            variant="danger"
            size="sm"
            disabled={isBusy}
            onClick={onDelete}
          >
            DELETE
          </Button>
        </div>
      </DataTableCell>
    </DataTableRow>
  );
}
