"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { SiteHeader } from "@/components/site-header";
import { buttonClass } from "@/components/ui/docket";
import { sanitizeNextPath } from "@/lib/session-core";

type AuthMode = "login" | "register";

interface AuthUser {
  id: number | null;
  username: string;
}

interface AuthFormProps {
  mode: AuthMode;
  next?: string;
}

const inputClasses =
  "min-h-11 w-full rounded-md border border-rule bg-sheet px-3.5 py-2.5 text-base text-ink placeholder:text-ink/30 outline-none transition-colors focus:border-cobalt focus:ring-2 focus:ring-cobalt/15";

const labelClasses =
  "mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink/60";

export function AuthForm({ mode, next }: AuthFormProps) {
  const isRegister = mode === "register";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      setError("Username and password are required.");
      return;
    }
    if (isRegister) {
      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setPending(true);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: trimmedUsername, password }),
      });

      let data: { user?: AuthUser; error?: string } = {};
      try {
        data = (await response.json()) as { user?: AuthUser; error?: string };
      } catch {
        data = {};
      }

      if (!response.ok) {
        setError(data.error ?? "Something went wrong. Try again.");
        return;
      }

      if (isRegister) {
        setSuccess(`Account created for ${data.user?.username ?? trimmedUsername}. You can sign in now.`);
        setPassword("");
        setConfirmPassword("");
      } else {
        window.location.replace(sanitizeNextPath(next));
      }
    } catch {
      setError("Unable to reach the server. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <SiteHeader />

      <main className="grid flex-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section className="relative hidden flex-col justify-between overflow-hidden border-r border-rule bg-sheet p-10 lg:flex xl:p-14">
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-cobalt">
              Research account / Shared access
            </p>
            <h1 className="mt-6 max-w-lg font-display text-5xl font-semibold leading-[1.02] tracking-[-0.04em] text-ink xl:text-6xl">
              One account for the field, the desktop, and the phone.
            </h1>
            <p className="mt-6 max-w-md text-base leading-7 text-ink/65">
              Use the same sign-in across every place the research happens. Field notes stay tied
              to one workspace.
            </p>
          </div>

          <div className="border-t border-rule pt-5">
            <dl className="grid gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/55 sm:grid-cols-3">
              <div>
                <dt className="text-ink/35">01 / Web</dt>
                <dd className="mt-1 text-ink/75">Dashboard and workspace</dd>
              </div>
              <div>
                <dt className="text-ink/35">02 / Desktop</dt>
                <dd className="mt-1 text-ink/75">Research client</dd>
              </div>
              <div>
                <dt className="text-ink/35">03 / Mobile</dt>
                <dd className="mt-1 text-ink/75">On-site capture</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="flex items-center justify-center px-5 py-12 sm:px-8 lg:py-16">
          <div className="w-full max-w-md">
            <div className="rounded-lg border border-rule bg-sheet p-6 shadow-sm sm:p-8">
              <div className="border-b border-rule pb-5">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-ink/45">
                  {isRegister ? "New researcher access" : "Researcher access"}
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink">
                  {isRegister ? "Create your account" : "Welcome back"}
                </h2>
                <p className="mt-2 text-sm leading-6 text-ink/60">
                  {isRegister
                    ? "Register with a username and password to use the same account on web, desktop, and mobile."
                    : "Sign in to continue your research on web, desktop, and mobile."}
                </p>
              </div>

              <form className="mt-5 space-y-4" onSubmit={handleSubmit} noValidate>
                <div>
                  <label htmlFor="username" className={labelClasses}>
                    Username
                  </label>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    required
                    minLength={3}
                    maxLength={32}
                    pattern="[A-Za-z0-9_.-]+"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    className={inputClasses}
                    placeholder="researcher"
                  />
                  {isRegister ? (
                    <p className="mt-1.5 text-xs leading-5 text-ink/50">
                      3–32 characters: letters, numbers, dots, dashes, or underscores.
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="password" className={labelClasses}>
                    Password
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete={isRegister ? "new-password" : "current-password"}
                    required
                    minLength={isRegister ? 8 : undefined}
                    maxLength={128}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className={inputClasses}
                    placeholder={isRegister ? "At least 8 characters" : "Your password"}
                  />
                </div>

                {isRegister ? (
                  <div>
                    <label htmlFor="confirm-password" className={labelClasses}>
                      Confirm password
                    </label>
                    <input
                      id="confirm-password"
                      name="confirm-password"
                      type="password"
                      autoComplete="new-password"
                      required
                      minLength={8}
                      maxLength={128}
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      className={inputClasses}
                      placeholder="Repeat your password"
                    />
                  </div>
                ) : null}

                {error ? (
                  <p
                    role="alert"
                    className="rounded-md border border-stamp/35 bg-stamp/[0.05] px-3 py-2 text-sm leading-5 text-stamp"
                  >
                    {error}
                  </p>
                ) : null}
                {success ? (
                  <p
                    role="status"
                    className="rounded-md border border-leaf/35 bg-leaf/[0.05] px-3 py-2 text-sm leading-5 text-leaf"
                  >
                    {success}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={pending}
                  className={`${buttonClass.primary} h-11 w-full`}
                >
                  {pending ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
                </button>
              </form>
            </div>

            <div className="mt-5 flex flex-col gap-2 px-1 text-sm text-ink/60 sm:flex-row sm:items-center sm:justify-between">
              {isRegister ? (
                <Link href="/login" className="font-medium text-cobalt underline-offset-4 hover:underline">
                  Already have an account? Sign in
                </Link>
              ) : (
                <Link href="/register" className="font-medium text-cobalt underline-offset-4 hover:underline">
                  Need an account? Register
                </Link>
              )}
              <Link href="/" className="underline-offset-4 hover:text-ink hover:underline">
                Back home
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
