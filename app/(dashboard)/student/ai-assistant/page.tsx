import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AIChatWidget } from "@/app/components/ai-chat-widget";
import { PageHeader, PageShell } from "@/app/components/layout/page-shell";
import { PromptGeneratorTab } from "@/app/components/prompt-generator-tab";
import { StudentStats } from "@/app/components/student-stats";
import { ButtonLink } from "@/app/components/ui/button";
import { SkeletonCard } from "@/app/components/ui/skeleton";
import { FadeUp } from "@/app/components/motion";

function StatsSkeleton() {
  return (
    <>
      {[...Array(4)].map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </>
  );
}

export default async function AIAssistantPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="relative min-h-dvh font-[family-name:var(--font-mono)]">
      <PageShell maxWidth="max-w-5xl">
        <FadeUp>
          <PageHeader
            eyebrow="AI LEARNING"
            title="Konstrukt Assistant"
            description="Your AI learning guide and design engineer"
            actions={
              <ButtonLink href="/student" variant="outline" size="sm">
                ← DASHBOARD
              </ButtonLink>
            }
          />
        </FadeUp>

        <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Suspense fallback={<StatsSkeleton />}>
            <StudentStats />
          </Suspense>
        </div>

        <PromptGeneratorTab />
      </PageShell>
    </div>
  );
}
