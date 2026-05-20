"use client";

import { useSignUp } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ComponentProps } from "react";

type FormSubmitHandler = NonNullable<ComponentProps<"form">["onSubmit"]>;

const inputClassName =
  "w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-elevated)] px-4 py-2.5 font-mono text-[var(--text-sm)] text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--accent-intelligence)] focus:shadow-[var(--shadow-focus)]";

function getClerkErrorMessage(
  error: { longMessage?: string; message?: string } | null,
) {
  return error?.longMessage ?? error?.message ?? "Something went wrong.";
}

function emailNeedsVerification(
  signUp: ReturnType<typeof useSignUp>["signUp"],
) {
  return signUp.unverifiedFields.includes("email_address");
}

export function CustomSignUpForm() {
  const { signUp, fetchStatus } = useSignUp();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isReady = fetchStatus !== "fetching";

  const onSignUp: FormSubmitHandler = async (event) => {
    event.preventDefault();
    if (!isReady) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const { error: signUpError } = await signUp.password({
        emailAddress: email,
        username,
        password,
      });

      if (signUpError) {
        setError(getClerkErrorMessage(signUpError));
        return;
      }

      if (emailNeedsVerification(signUp)) {
        const { error: sendError } = await signUp.verifications.sendEmailCode();
        if (sendError) {
          setError(getClerkErrorMessage(sendError));
          return;
        }

        setPendingVerification(true);
        return;
      }

      const { error: finalizeError } = await signUp.finalize();
      if (finalizeError) {
        setError(getClerkErrorMessage(finalizeError));
        return;
      }

      router.push("/");
    } finally {
      setIsSubmitting(false);
    }
  };

  const onVerify: FormSubmitHandler = async (event) => {
    event.preventDefault();
    if (!isReady) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const { error: verifyError } = await signUp.verifications.verifyEmailCode({
        code,
      });

      if (verifyError) {
        setError(getClerkErrorMessage(verifyError));
        return;
      }

      const { error: finalizeError } = await signUp.finalize();
      if (finalizeError) {
        setError(getClerkErrorMessage(finalizeError));
        return;
      }

      router.push("/");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isReady) {
    return (
      <div className="w-full max-w-sm text-center text-[var(--text-sm)] text-[var(--text-secondary)]">
        Loading…
      </div>
    );
  }

  const submitClassName =
    "font-mono-label w-full rounded-[var(--radius-md)] border border-[var(--accent-intelligence)] bg-[var(--accent-intelligence)] px-4 py-2.5 text-xs font-bold text-[var(--text-inverse)] transition-[transform,opacity] hover:enabled:scale-[1.01] active:enabled:scale-[0.98] disabled:opacity-50";

  if (pendingVerification) {
    return (
      <div className="card-premium w-full max-w-sm space-y-6 p-8">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Verify your email
          </h1>
          <p className="text-[var(--text-sm)] text-[var(--text-secondary)]">
            Enter the code sent to {email}
          </p>
        </div>
        <form onSubmit={onVerify} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="code" className="font-mono-label text-[10px] text-[var(--text-secondary)]">
              Verification code
            </label>
            <input
              id="code"
              name="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              value={code}
              onChange={(event) => setCode(event.target.value)}
              className={inputClassName}
            />
          </div>
          {error ? <p className="text-[var(--text-sm)] text-[var(--accent-danger)]">{error}</p> : null}
          <button type="submit" disabled={isSubmitting} className={submitClassName}>
            {isSubmitting ? "Verifying…" : "Verify email"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="card-premium w-full max-w-sm space-y-6 p-8">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Create your account
        </h1>
        <p className="text-[var(--text-sm)] text-[var(--text-secondary)]">Join KONSTRUKT</p>
      </div>
      <form onSubmit={onSignUp} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="email" className="font-mono-label text-[10px] text-[var(--text-secondary)]">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClassName}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="username" className="font-mono-label text-[10px] text-[var(--text-secondary)]">
            Username
          </label>
          <input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            required
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className={inputClassName}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="password" className="text-sm text-zinc-300">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputClassName}
          />
        </div>
        {error ? <p className="text-[var(--text-sm)] text-[var(--accent-danger)]">{error}</p> : null}
        <button type="submit" disabled={isSubmitting} className={submitClassName}>
          {isSubmitting ? "Creating account…" : "Continue"}
        </button>
      </form>
      <p className="text-center text-[var(--text-sm)] text-[var(--text-secondary)]">
        Already have an account?{" "}
        <Link href="/sign-in" className="text-[var(--accent-intelligence)] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
