import Link from "next/link";
import { ButtonLink } from "@/app/components/ui/button";

type ForbiddenPageProps = {
  searchParams: Promise<{ from?: string }>;
};

export default async function ForbiddenPage({
  searchParams,
}: ForbiddenPageProps) {
  const params = await searchParams;
  const from = params?.from;

  return (
    <main className="flex min-h-dvh items-center justify-center px-6 py-16">
      <section className="card-premium flex w-full max-w-lg flex-col items-center gap-4 p-8 text-center">
        <p className="font-mono-label text-[10px] text-[var(--accent-mastery)]">
          403
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">Access denied</h1>
        <p className="text-[var(--text-sm)] leading-relaxed text-[var(--text-secondary)]">
          {from === "admin"
            ? "The admin console is restricted to administrator accounts."
            : "You don't have permission to view this area."}{" "}
          If you believe this is a mistake, contact a KONSTRUKT admin.
        </p>
        <ButtonLink href="/student" variant="outline" size="sm">
          ← BACK TO STUDENT DASHBOARD
        </ButtonLink>
      </section>
    </main>
  );
}
