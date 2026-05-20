import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Geist, Geist_Mono, Noto_Sans, Playfair_Display } from "next/font/google";
import { clerkAppearance } from "@/lib/clerk-appearance";
import "./globals.css";
import { cn } from "@/lib/utils";

const playfairDisplayHeading = Playfair_Display({subsets:['latin'],variable:'--font-heading'});

const notoSans = Noto_Sans({subsets:['latin'],variable:'--font-sans'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KONSTRUKT",
  description: "KONSTRUKT",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider appearance={clerkAppearance}>
      <html
        lang="en"
        className={cn(
          "dark h-full antialiased",
          geistSans.variable,
          geistMono.variable,
          notoSans.variable,
          playfairDisplayHeading.variable,
          "font-sans",
        )}
      >
        <body className="flex min-h-dvh flex-col bg-[var(--bg-primary)] text-[var(--text-body)]">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
