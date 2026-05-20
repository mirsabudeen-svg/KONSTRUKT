import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ButtonLink } from "@/app/components/ui/button";
import { getUserEmail } from "@/lib/get-user-email";
export default async function HomePage() {
  const user = await currentUser();

  if (user) {
    redirect("/student");
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 py-16">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        aria-hidden
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 0%, rgba(0,229,204,0.12) 0%, transparent 65%)",
        }}
      />

      <section className="relative z-[1] flex max-w-2xl flex-col items-center gap-8 text-center">
        <p className="font-mono-label text-[10px] text-[var(--accent-intelligence)]">
          KONSTRUKT PLATFORM
        </p>
        <h1 className="text-gradient-cyan text-4xl font-semibold tracking-tight md:text-5xl">
          Build the future with AI, 3D, and robotics
        </h1>
        <p className="max-w-lg text-[var(--text-sm)] leading-relaxed text-[var(--text-secondary)]">
          Premium training for students — design models, monitor prints, and
          master prompt engineering in one cohesive workspace.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <ButtonLink href="/sign-in" variant="primary" size="lg">
            SIGN IN
          </ButtonLink>
          <ButtonLink href="/sign-up" variant="outline" size="lg">
            CREATE ACCOUNT
          </ButtonLink>
        </div>

        <p className="text-[var(--text-xs)] text-[var(--text-muted)]">
          Already have access?{" "}
          <Link href="/sign-in" className="text-[var(--accent-intelligence)]">
            Sign in here
          </Link>
        </p>
      </section>
    </main>
  );
}
