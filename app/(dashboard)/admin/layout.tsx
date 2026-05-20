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
    <div className="grid min-h-dvh grid-cols-1 bg-[var(--bg-primary)] font-[family-name:var(--font-mono)] text-[var(--text-primary)] lg:grid-cols-[minmax(220px,240px)_1fr]">
      <AdminSidebar />
      <div className="flex min-w-0 flex-col">
        <header className="glass-panel sticky top-0 z-[var(--z-sticky)] flex h-16 items-center border-b border-[var(--border-default)] px-6 md:px-8">
          <h1 className="font-mono-label text-xs tracking-widest text-[var(--text-primary)]">
            ADMIN DASHBOARD
          </h1>
        </header>
        <main className="flex-1 p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
