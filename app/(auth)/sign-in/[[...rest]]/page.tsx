import { SignIn } from "@clerk/nextjs";
import Link from "next/link";
import { clerkAppearance } from "@/lib/clerk-appearance";

export default function SignInPage() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center px-6 py-12">
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 50% 40% at 50% 0%, rgba(0,229,204,0.1) 0%, transparent 70%)",
        }}
      />
      <div className="relative z-[1] flex w-full max-w-md flex-col items-center gap-6">
        <Link
          href="/"
          className="font-mono text-sm font-bold tracking-[0.12em] text-[var(--accent-intelligence)]"
        >
          KONSTRUKT
        </Link>
        <SignIn routing="path" path="/sign-in" appearance={clerkAppearance} />
      </div>
    </main>
  );
}
