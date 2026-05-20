import { AgentDock } from "@/app/components/agent-dock";

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <AgentDock />
    </>
  );
}
