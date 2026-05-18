"use client";

import { SignOutButton, useUser } from "@clerk/nextjs";

export default function StudentDashboardPage() {
  const { isLoaded, user } = useUser();

  const email =
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses[0]?.emailAddress;

  if (!isLoaded) {
    return (
      <section className="flex min-h-screen items-center justify-center bg-[#0A0A0A] text-[#E0E0E0]">
        <p className="text-sm text-[#888888]">Loading...</p>
      </section>
    );
  }

  return (
    <section className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#0A0A0A] px-6 text-white">
      <h1 className="font-[family-name:var(--font-space-mono)] text-2xl font-bold tracking-tight">
        KONSTRUKT Student Dashboard
      </h1>
      <p className="text-sm text-[#E0E0E0]">{email ?? "No email on file"}</p>
      <SignOutButton>
        <button
          type="button"
          className="rounded-sm border-2 border-[#00E5CC] px-6 py-3 text-sm font-bold text-[#00E5CC] transition-colors hover:bg-[rgba(0,229,204,0.08)]"
        >
          Sign out
        </button>
      </SignOutButton>
    </section>
  );
}