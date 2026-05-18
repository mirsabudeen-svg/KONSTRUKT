import Link from "next/link";

type ForbiddenPageProps = {
  searchParams: Promise<{ from?: string }>;
};

export default async function ForbiddenPage({
  searchParams,
}: ForbiddenPageProps) {
  const params = await searchParams;
  const from = params?.from;

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "var(--bg-primary)",
        color: "var(--text-primary)",
        fontFamily: "var(--font-primary)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <section
        style={{
          maxWidth: 520,
          width: "100%",
          background: "var(--bg-surface-1)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-md)",
          padding: "var(--space-8)",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.1em",
            color: "var(--accent-mastery)",
          }}
        >
          403
        </p>
        <h1
          style={{
            margin: 0,
            fontSize: "1.5rem",
            fontWeight: 700,
            letterSpacing: "0.02em",
          }}
        >
          ACCESS DENIED
        </h1>
        <p
          style={{
            margin: 0,
            color: "var(--text-body)",
            fontSize: 14,
            lineHeight: 1.5,
          }}
        >
          {from === "admin"
            ? "The admin console is restricted to administrator accounts."
            : "You don't have permission to view this area."}{" "}
          If you believe this is a mistake, contact a KONSTRUKT admin.
        </p>

        <Link
          href="/student"
          style={{
            alignSelf: "center",
            display: "inline-block",
            padding: "10px 16px",
            border: "2px solid var(--accent-intelligence)",
            color: "var(--accent-intelligence)",
            borderRadius: "var(--radius-sm)",
            fontWeight: 700,
            fontSize: 12,
            letterSpacing: "0.05em",
            textDecoration: "none",
          }}
        >
          ← BACK TO STUDENT DASHBOARD
        </Link>
      </section>
    </main>
  );
}
