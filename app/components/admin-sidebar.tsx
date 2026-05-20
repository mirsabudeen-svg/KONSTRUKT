"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type NavItem = {
  label: string;
  href: string;
  icon: ReactNode;
};

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: <HomeIcon /> },
  { label: "Students", href: "/admin/students", icon: <UsersIcon /> },
  { label: "Analytics", href: "/admin/analytics", icon: <ChartIcon /> },
];

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminSidebar() {
  const pathname = usePathname() ?? "/admin";

  return (
    <aside className="sticky top-0 flex min-h-dvh w-full flex-col border-r border-[var(--border-default)] bg-[var(--bg-surface-1)] py-6 font-[family-name:var(--font-mono)]">
      <div className="border-b border-[var(--border-divider)] px-6 pb-6">
        <Link
          href="/admin"
          className="font-mono text-sm font-bold tracking-[0.08em] text-[var(--accent-intelligence)]"
        >
          KONSTRUKT · ADMIN
        </Link>
      </div>

      <nav aria-label="Admin" className="mt-6 flex flex-col gap-1 px-2">
        {navItems.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex items-center gap-3 rounded-[var(--radius-md)] px-4 py-2.5 text-[13px] font-bold tracking-wide transition-colors",
                active
                  ? "text-[var(--accent-intelligence)]"
                  : "text-[var(--text-body)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]",
              )}
            >
              {active ? (
                <motion.span
                  layoutId="admin-nav-active"
                  className="absolute inset-0 rounded-[var(--radius-md)] border border-[var(--border-emphasis)] bg-[var(--accent-intelligence-muted)]"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              ) : null}
              <span
                aria-hidden
                className={cn(
                  "relative z-[1] inline-flex h-4 w-4",
                  active
                    ? "text-[var(--accent-intelligence)]"
                    : "text-[var(--text-secondary)]",
                )}
              >
                {item.icon}
              </span>
              <span className="relative z-[1] font-mono-label text-[11px]">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto px-6 pt-8">
        <Link
          href="/student"
          className="font-mono-label text-[10px] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-intelligence)]"
        >
          ← STUDENT VIEW
        </Link>
      </div>
    </aside>
  );
}

function iconBase(children: ReactNode) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="100%"
      height="100%"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
    >
      {children}
    </svg>
  );
}

function HomeIcon() {
  return iconBase(
    <>
      <path d="M3 11l9-7 9 7" />
      <path d="M5 10v10h14V10" />
    </>,
  );
}

function UsersIcon() {
  return iconBase(
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M15 20c0-2.5 2-4.5 4.5-4.5" />
    </>,
  );
}

function ChartIcon() {
  return iconBase(
    <>
      <path d="M4 20V4" />
      <path d="M4 20h16" />
      <rect x="7" y="12" width="3" height="6" />
      <rect x="12" y="8" width="3" height="10" />
      <rect x="17" y="4" width="3" height="14" />
    </>,
  );
}
