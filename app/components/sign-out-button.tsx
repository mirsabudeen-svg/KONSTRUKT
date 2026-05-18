"use client";

import { SignOutButton as ClerkSignOutButton } from "@clerk/nextjs";

export function SignOutButton() {
  return (
    <ClerkSignOutButton>
      <button
        type="button"
        className="rounded-md border border-zinc-700 px-4 py-2 text-sm text-white transition-colors hover:bg-zinc-900"
      >
        Sign out
      </button>
    </ClerkSignOutButton>
  );
}
