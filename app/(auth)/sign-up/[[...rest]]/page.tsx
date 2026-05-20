import Link from "next/link";
import { CustomSignUpForm } from "@/app/components/custom-sign-up-form";

export default function SignUpPage() {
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
      <div className="relative z-[1] flex w-full max-w-lg flex-col items-center gap-6">
        <Link
          href="/"
          className="font-mono text-sm font-bold tracking-[0.12em] text-[var(--accent-intelligence)]"
        >
          KONSTRUKT
        </Link>
        <CustomSignUpForm />
      </div>
    </main>
  );
}
