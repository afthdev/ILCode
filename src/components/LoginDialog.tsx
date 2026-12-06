"use client";

import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export function LoginDialog() {
  const { isLoginOpen, closeLogin, login, user } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isLoginOpen) return;

    restoreRef.current = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLogin();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      restoreRef.current?.focus?.();
    };
  }, [isLoginOpen, closeLogin]);

  if (!isLoginOpen) return null;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      await login(username.trim(), password);
      setPassword("");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Login failed. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <button
        type="button"
        aria-label="Close login"
        onClick={closeLogin}
        className="drawer-backdrop absolute inset-0 h-full w-full cursor-default bg-black/35 backdrop-blur-[2px] dark:bg-black/60"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Log in to ILCode"
        className="pop relative w-full max-w-[380px] rounded-2xl border border-line bg-surface p-6 shadow-[0_40px_80px_-40px_rgba(20,20,18,0.55)]"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Account</p>
            <h2 className="mt-1 text-[20px] font-semibold tracking-tight">
              Log in
            </h2>
          </div>
          <button
            type="button"
            onClick={closeLogin}
            aria-label="Close login"
            className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            ✕
          </button>
        </div>

        <p className="mt-2 text-[13px] leading-6 text-muted">
          {user
            ? `You are signed in as ${user.username}. Manage your account or log out in Settings.`
            : "Sign in to keep your solved exercises on the backend instead of this browser only."}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted">
              Username
            </span>
            <input
              ref={inputRef}
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              required
              className="mt-1.5 w-full rounded-lg border border-line-strong bg-paper px-3 py-2 font-mono text-[13px] text-ink outline-none transition-colors focus:border-accent"
            />
          </label>

          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted">
              Password
            </span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
              className="mt-1.5 w-full rounded-lg border border-line-strong bg-paper px-3 py-2 font-mono text-[13px] text-ink outline-none transition-colors focus:border-accent"
            />
          </label>

          {error ? (
            <p className="rounded-lg bg-bad-soft px-3 py-2 text-[12.5px] text-bad">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            className="mt-1 w-full rounded-lg bg-ink px-4 py-2.5 text-[13px] font-medium text-paper transition-colors hover:bg-accent disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Log in"}
          </button>
        </form>

        <p className="mt-4 text-[11px] leading-5 text-muted">
          Accounts are configured on the ILCode backend — there is no sign-up.
          Progress is merged with what is already saved in this browser.
        </p>
      </div>
    </div>
  );
}
