"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type NavItem = {
  label: string;
  href: string;
  icon: ReactNode;
};

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: <HomeIcon /> },
  { label: "Students", href: "/admin/students", icon: <UsersIcon /> },
  { label: "Analytics", href: "/admin/analytics", icon: <ChartIcon /> },
  { label: "Batches", href: "/admin/batches", icon: <GroupIcon /> },
  { label: "Settings", href: "/admin/settings", icon: <GearIcon /> },
];

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminSidebar() {
  const pathname = usePathname() ?? "/admin";

  return (
    <aside
      style={{
        position: "sticky",
        top: 0,
        alignSelf: "flex-start",
        width: "100%",
        minHeight: "100vh",
        background: "var(--bg-surface-1)",
        borderRight: "1px solid var(--border-default)",
        padding: "var(--space-6) 0",
        fontFamily: "var(--font-primary)",
      }}
    >
      <div
        style={{
          padding: "0 var(--space-6) var(--space-6)",
          borderBottom: "1px solid var(--border-divider)",
        }}
      >
        <Link
          href="/admin"
          style={{
            color: "var(--accent-intelligence)",
            fontWeight: 700,
            fontSize: 14,
            letterSpacing: "0.05em",
            textDecoration: "none",
          }}
        >
          KONSTRUKT · ADMIN
        </Link>
      </div>

      <nav
        aria-label="Admin"
        style={{
          marginTop: "var(--space-6)",
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        {navItems.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "10px 24px",
                color: active
                  ? "var(--accent-intelligence)"
                  : "var(--text-body)",
                background: active ? "rgba(0, 229, 204, 0.08)" : "transparent",
                borderLeft: active
                  ? "2px solid var(--accent-intelligence)"
                  : "2px solid transparent",
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: "0.05em",
                textDecoration: "none",
                transition: "background var(--transition-fast), color var(--transition-fast)",
              }}
            >
              <span
                aria-hidden
                style={{
                  display: "inline-flex",
                  width: 16,
                  height: 16,
                  color: active
                    ? "var(--accent-intelligence)"
                    : "var(--text-secondary)",
                }}
              >
                {item.icon}
              </span>
              {item.label.toUpperCase()}
            </Link>
          );
        })}
      </nav>

      <div
        style={{
          marginTop: "var(--space-8)",
          padding: "0 var(--space-6)",
        }}
      >
        <Link
          href="/student"
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.05em",
            color: "var(--text-secondary)",
            textDecoration: "none",
          }}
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

function GroupIcon() {
  return iconBase(
    <>
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
    </>,
  );
}

function GearIcon() {
  return iconBase(
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />
    </>,
  );
}
