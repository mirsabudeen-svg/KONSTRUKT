import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { LandingPage } from "@/components/marketing/landing-page";

export default async function HomePage() {
  const user = await currentUser();

  if (user) {
    redirect("/student");
  }

  return (
    <main className="relative min-h-dvh bg-[var(--bg-primary)]">
      <LandingPage />
    </main>
  );
}
