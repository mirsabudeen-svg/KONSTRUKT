"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import { quickActions, stats, trainingModules } from "@/lib/student-dashboard-data";

function getDisplayName(
  firstName: string | null | undefined,
  lastName: string | null | undefined,
  username: string | null | undefined,
  email: string | undefined,
) {
  const fullName = [firstName, lastName].filter(Boolean).join(" ").trim();
  if (fullName) return fullName;
  if (username) return username;
  if (email) return email.split("@")[0] ?? "Student";
  return "Student";
}

export default function StudentDashboardPage() {
  const { isLoaded, user } = useUser();
  const { signOut } = useClerk();

  const email =
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses[0]?.emailAddress;

  const displayName = getDisplayName(
    user?.firstName,
    user?.lastName,
    user?.username,
    email,
  );

  const progress = 0;

  if (!isLoaded) {
    return (
      <section
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--bg-primary)",
          fontFamily: "var(--font-primary)",
          color: "var(--text-secondary)",
        }}
      >
        Loading dashboard...
      </section>
    );
  }

  return (
    <section
      style={{
        minHeight: "100vh",
        background: "var(--bg-primary)",
        fontFamily: "var(--font-primary)",
      }}
    >
      <header
        style={{
          height: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
          background: "var(--bg-primary)",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          position: "sticky",
          top: 0,
          zIndex: 1100,
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <span
          style={{
            color: "var(--accent-intelligence)",
            fontWeight: 700,
            fontSize: 18,
            letterSpacing: "0.02em",
          }}
        >
          KONSTRUKT
        </span>
        <nav style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <span style={{ color: "var(--text-body)", fontSize: 14 }}>{email ?? "—"}</span>
          <button
            type="button"
            onClick={() => signOut({ redirectUrl: "/sign-in" })}
            style={{
              fontFamily: "var(--font-primary)",
              fontWeight: 700,
              fontSize: 12,
              letterSpacing: "0.05em",
              padding: "8px 16px",
              background: "transparent",
              color: "var(--accent-intelligence)",
              border: "2px solid var(--accent-intelligence)",
              borderRadius: 2,
              cursor: "pointer",
            }}
          >
            SIGN OUT
          </button>
        </nav>
      </header>

      <main
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "24px 16px 48px",
          display: "flex",
          flexDirection: "column",
          gap: 32,
        }}
      >
        <article
          style={{
            background: "var(--bg-surface-1)",
            border: "1px solid var(--border-default)",
            borderRadius: 4,
            padding: 24,
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
          className="lg:flex-row lg:justify-between lg:items-start"
        >
          <section style={{ flex: 1, minWidth: 0 }}>
            <h1
              style={{
                color: "var(--text-primary)",
                fontSize: 28,
                fontWeight: 700,
                margin: "0 0 8px",
                lineHeight: 1.2,
              }}
            >
              {displayName}
            </h1>
            <p style={{ color: "var(--text-body)", fontSize: 14, margin: "0 0 16px" }}>
              {email ?? "—"}
            </p>
            <span
              style={{
                display: "inline-block",
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.05em",
                padding: "4px 12px",
                color: "var(--accent-intelligence)",
                border: "1px solid var(--accent-intelligence)",
                borderRadius: 9999,
                marginBottom: 24,
              }}
            >
              FUTURE KONTRAKTOR
            </span>
            <p
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.05em",
                color: "var(--text-secondary)",
                margin: "0 0 8px",
              }}
            >
              PROGRAM COMPLETION
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  flex: 1,
                  height: 8,
                  background: "var(--bg-surface-2)",
                  borderRadius: 9999,
                  overflow: "hidden",
                }}
              >
                <span
                  style={{
                    display: "block",
                    height: "100%",
                    width: `${progress}%`,
                    background: "var(--accent-intelligence)",
                    borderRadius: 9999,
                  }}
                />
              </div>
              <span
                style={{
                  color: "var(--accent-intelligence)",
                  fontSize: 14,
                  fontWeight: 700,
                  minWidth: 36,
                }}
              >
                {progress}%
              </span>
            </div>
          </section>

          <aside
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
              width: "100%",
              maxWidth: 280,
            }}
            className="lg:w-auto"
          >
            <div
              style={{
                background: "var(--bg-primary)",
                border: "1px solid var(--border-default)",
                borderRadius: 4,
                padding: 16,
              }}
            >
              <p
                style={{
                  fontSize: 10,
                  letterSpacing: "0.05em",
                  color: "var(--text-secondary)",
                  margin: "0 0 4px",
                }}
              >
                BATCH
              </p>
              <p style={{ margin: 0, color: "var(--text-primary)", fontWeight: 700, fontSize: 14 }}>
                BATCH 01
              </p>
            </div>
            <div
              style={{
                background: "var(--bg-primary)",
                border: "1px solid var(--border-default)",
                borderRadius: 4,
                padding: 16,
              }}
            >
              <p
                style={{
                  fontSize: 10,
                  letterSpacing: "0.05em",
                  color: "var(--text-secondary)",
                  margin: "0 0 4px",
                }}
              >
                TRAINER
              </p>
              <p style={{ margin: 0, color: "var(--text-secondary)", fontWeight: 700, fontSize: 14 }}>
                NOT ASSIGNED
              </p>
            </div>
          </aside>
        </article>

        <section>
          <h2
            style={{
              color: "var(--text-primary)",
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.05em",
              margin: "0 0 16px",
            }}
          >
            TRAINING MODULES
          </h2>
          <ul className="grid list-none grid-cols-2 gap-3 p-0 lg:grid-cols-5 lg:gap-4">
            {trainingModules.map((module) => {
              const unlocked = module.status === "unlocked";
              return (
                <li
                  key={module.day}
                  style={{
                    background: "var(--bg-surface-1)",
                    border: "1px solid var(--border-default)",
                    borderLeft: unlocked
                      ? "2px solid var(--accent-intelligence)"
                      : undefined,
                    borderRadius: 4,
                    padding: 16,
                    opacity: unlocked ? 1 : 0.5,
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                    minHeight: 120,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: unlocked
                          ? "var(--accent-intelligence)"
                          : "var(--text-secondary)",
                      }}
                    >
                      DAY {String(module.day).padStart(2, "0")}
                    </span>
                    <span
                      style={{
                        fontSize: 9,
                        fontWeight: 700,
                        letterSpacing: "0.05em",
                        padding: "2px 8px",
                        borderRadius: 9999,
                        border: unlocked
                          ? "1px solid var(--accent-intelligence)"
                          : "1px solid var(--border-default)",
                        color: unlocked
                          ? "var(--accent-intelligence)"
                          : "var(--text-secondary)",
                      }}
                    >
                      {unlocked ? "UNLOCKED" : "LOCKED"}
                    </span>
                  </div>
                  <h3
                    style={{
                      margin: 0,
                      fontSize: 13,
                      fontWeight: 700,
                      color: "var(--text-primary)",
                      lineHeight: 1.4,
                      flex: 1,
                    }}
                  >
                    {module.title}
                  </h3>
                </li>
              );
            })}
          </ul>
        </section>

        <section>
          <h2
            style={{
              color: "var(--text-primary)",
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.05em",
              margin: "0 0 16px",
            }}
          >
            QUICK ACTIONS
          </h2>
          <ul className="grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-3">
            {quickActions.map((action) => (
              <li
                key={action.title}
                style={{
                  background: "var(--bg-surface-1)",
                  border: "1px solid var(--border-default)",
                  borderRadius: 4,
                  padding: 24,
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                <h3
                  style={{
                    margin: 0,
                    fontSize: 14,
                    fontWeight: 700,
                    color: "var(--text-primary)",
                    letterSpacing: "0.05em",
                  }}
                >
                  {action.title}
                </h3>
                <p style={{ margin: 0, fontSize: 14, color: "var(--text-body)", flex: 1 }}>
                  {action.description}
                </p>
                {action.meta ? (
                  <p
                    style={{
                      margin: 0,
                      fontSize: 12,
                      fontWeight: 700,
                      color: "var(--accent-intelligence)",
                    }}
                  >
                    {action.meta}
                  </p>
                ) : null}
                <button
                  type="button"
                  style={{
                    fontFamily: "var(--font-primary)",
                    fontWeight: 700,
                    fontSize: 12,
                    letterSpacing: "0.05em",
                    padding: "10px 16px",
                    background: "transparent",
                    color: action.primary
                      ? "var(--accent-intelligence)"
                      : "var(--text-secondary)",
                    border: action.primary
                      ? "2px solid var(--accent-intelligence)"
                      : "1px solid var(--border-default)",
                    borderRadius: 2,
                    cursor: "pointer",
                    alignSelf: "flex-start",
                  }}
                >
                  {action.button}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <ul className="grid list-none grid-cols-2 gap-3 p-0 lg:grid-cols-4 lg:gap-4">
            {stats.map((stat) => (
              <li
                key={stat.label}
                style={{
                  background: "var(--bg-surface-1)",
                  border: "1px solid var(--border-default)",
                  borderRadius: 4,
                  padding: 20,
                }}
              >
                <p
                  style={{
                    margin: "0 0 12px",
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: "0.05em",
                    color: "var(--text-secondary)",
                  }}
                >
                  {stat.label}
                </p>
                <p
                  style={{
                    margin: 0,
                    fontSize: 40,
                    fontWeight: 700,
                    lineHeight: 1,
                    color: "var(--accent-intelligence)",
                    fontFamily: "var(--font-primary)",
                  }}
                >
                  {stat.value}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </section>
  );
}
