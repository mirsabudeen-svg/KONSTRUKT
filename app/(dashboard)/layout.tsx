import { Space_Mono } from "next/font/google";

const spaceMono = Space_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-space-mono",
});

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className={`${spaceMono.variable} relative min-h-dvh bg-[var(--bg-primary)] text-[var(--text-body)]`}
    >
      {children}
    </div>
  );
}
