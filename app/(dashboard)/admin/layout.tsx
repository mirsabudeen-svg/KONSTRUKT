import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AdminSidebar } from "@/app/components/admin-sidebar";
import { checkAdminAccess } from "@/lib/check-admin";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const { isAdmin } = await checkAdminAccess(userId);

  if (!isAdmin) {
    redirect("/student?error=admin-required");
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg-primary)",
        fontFamily: "var(--font-primary)",
        color: "var(--text-primary)",
        display: "grid",
        gridTemplateColumns: "minmax(220px, 20%) 1fr",
      }}
    >
      <AdminSidebar />
      <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        <header
          style={{
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 var(--space-8)",
            borderBottom: "1px solid var(--border-default)",
            background: "var(--bg-primary)",
            position: "sticky",
            top: 0,
            zIndex: 1100,
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: "1.5rem",
              fontWeight: 700,
              letterSpacing: "0.02em",
            }}
          >
            ADMIN DASHBOARD
          </h1>
        </header>
        <main style={{ padding: "var(--space-8)", flex: 1 }}>{children}</main>
      </div>
    </div>
  );
}
