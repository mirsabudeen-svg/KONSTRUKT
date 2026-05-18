"use client";

import { useSignUp } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ComponentProps } from "react";

type FormSubmitHandler = NonNullable<ComponentProps<"form">["onSubmit"]>;

const inputClassName =
  "w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-zinc-500";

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

      if (signUp.status === "complete") {
        const { error: finalizeError } = await signUp.finalize();
        if (finalizeError) {
          setError(getClerkErrorMessage(finalizeError));
          return;
        }
        router.push("/");
        return;
      }

      setError("Unable to continue sign-up. Please try again.");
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

      if (signUp.status !== "complete") {
        setError("Verification incomplete. Please try again.");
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
      <div className="w-full max-w-sm text-center text-sm text-zinc-400">
        Loading…
      </div>
    );
  }

  if (pendingVerification) {
    return (
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Verify your email
          </h1>
          <p className="text-sm text-zinc-400">Enter the code sent to {email}</p>
        </div>
        <form onSubmit={onVerify} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="code" className="text-sm text-zinc-300">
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
          {error ? <p className="text-sm text-red-400">{error}</p> : null}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-white px-4 py-2 text-sm font-medium text-black transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {isSubmitting ? "Verifying…" : "Verify email"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          Create your account
        </h1>
        <p className="text-sm text-zinc-400">Join KONSTRUKT</p>
      </div>
      <form onSubmit={onSignUp} className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm text-zinc-300">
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
          <label htmlFor="username" className="text-sm text-zinc-300">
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
        {error ? <p className="text-sm text-red-400">{error}</p> : null}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-md bg-white px-4 py-2 text-sm font-medium text-black transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {isSubmitting ? "Creating account…" : "Continue"}
        </button>
      </form>
      <p className="text-center text-sm text-zinc-400">
        Already have an account?{" "}
        <Link href="/sign-in" className="text-white hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
