// app/(dashboard)/student/ai-assistant/page.tsx (ENHANCED)
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { AIChatWidget } from "@/app/components/ai-chat-widget";
import { StudentStats } from "@/app/components/student-stats";
import { PromptGeneratorTab } from "@/app/components/prompt-generator-tab";

function StatsSkeleton() {
  return (
    <>
      {[...Array(4)].map((_, i) => (
        <div
          key={i}
          className="bg-[var(--bg-surface-1)] border border-[var(--border-default)] rounded-md p-4 animate-pulse"
        >
          <div className="h-3 bg-gray-700 rounded mb-2 w-20"></div>
          <div className="h-6 bg-gray-600 rounded w-16"></div>
        </div>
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
    <div className="min-h-screen bg-[var(--bg-primary)] p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold font-primary text-white mb-2">
                KONSTRUKT ASSISTANT
              </h1>
              <p className="text-gray-400 font-primary text-sm">
                Your AI learning guide & design engineer
              </p>
            </div>
            <Link
              href="/student"
              className="px-4 py-2 border border-[var(--accent-intelligence)] text-[var(--accent-intelligence)] rounded-md font-primary text-sm hover:bg-[var(--accent-intelligence)] hover:text-[var(--bg-primary)] transition-colors whitespace-nowrap"
            >
              ← DASHBOARD
            </Link>
          </div>

          {/* Quick Info Strip */}
          <div className="grid grid-cols-4 gap-4 mb-8">
            <Suspense fallback={<StatsSkeleton />}>
              <StudentStats />
            </Suspense>
          </div>
        </div>

        {/* Tabs */}
        <PromptGeneratorTab />
      </div>
    </div>
  );
}