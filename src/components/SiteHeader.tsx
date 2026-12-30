"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDrawer } from "./Drawer";
import { useAuth } from "@/lib/auth";
import { useProgress } from "@/lib/progress";
import { useTheme } from "@/lib/theme";

export function SiteHeader() {
  const pathname = usePathname();
  const { isOpen, open } = useDrawer();
  const { user, storage, openLogin } = useAuth();
  const { solvedCount, totalCount } = useProgress();
  const { resolvedTheme, toggleTheme } = useTheme();
  const percent = totalCount === 0 ? 0 : Math.round((solvedCount / totalCount) * 100);
  const onSettings = pathname === "/settings";
  const themeLabel =
    resolvedTheme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6">
        <Link href="/" className="group flex shrink-0 items-center gap-2 sm:gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-ink font-mono text-[10px] font-semibold tracking-tight text-paper transition-colors group-hover:bg-accent">
            IL
          </span>
          <span className="font-mono text-[14.5px] tracking-tight">ILCode</span>
        </Link>

        <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
          {user ? (
            <Link
              href="/settings"
              title="Account and settings"
              className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1.5 text-[11.5px] text-muted transition-colors hover:border-line-strong hover:text-ink"
            >
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  storage === "memory" ? "bg-amber" : "bg-good"
                }`}
                aria-hidden
              />
              <span className="min-w-0 max-w-[110px] truncate sm:max-w-[180px]">
                {user.username}
              </span>
              {storage === "memory" ? (
                <span
                  className="hidden shrink-0 rounded-full bg-amber-soft px-1.5 py-0.5 text-[9.5px] font-medium uppercase tracking-[0.08em] text-amber sm:inline-flex"
                  title="The backend has no persistent storage configured. Progress stays in this browser."
                >
                  no sync
                </span>
              ) : null}
            </Link>
          ) : (
            <button
              type="button"
              onClick={openLogin}
              className="shrink-0 rounded-full px-2.5 py-1.5 text-[12.5px] text-muted transition-colors hover:text-ink"
            >
              Log in
            </button>
          )}

          <div className="hidden items-center gap-2.5 text-[12px] text-muted md:flex">
            <span className="font-mono">
              {solvedCount}/{totalCount}
            </span>
            <span
              className="h-1 w-20 overflow-hidden rounded-full bg-line"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              aria-label="Course progress"
            >
              <span
                className="block h-full rounded-full bg-accent transition-[width] duration-500"
                style={{ width: `${percent}%` }}
              />
            </span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={themeLabel}
            title={themeLabel}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-muted transition-colors hover:border-line-strong hover:text-ink sm:h-8 sm:w-8"
          >
            <svg
              className="h-3.5 w-3.5 dark:hidden"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
            <svg
              className="hidden h-3.5 w-3.5 dark:block"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="m4.93 4.93 1.41 1.41" />
              <path d="m17.66 17.66 1.41 1.41" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
              <path d="m6.34 17.66-1.41 1.41" />
              <path d="m19.07 4.93-1.41 1.41" />
            </svg>
          </button>

          <Link
            href="/settings"
            aria-label="Settings"
            title="Settings"
            aria-current={onSettings ? "page" : undefined}
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors sm:h-8 sm:w-8 ${
              onSettings
                ? "border-ink bg-ink text-paper"
                : "border-line bg-surface text-muted hover:border-line-strong hover:text-ink"
            }`}
          >
            <svg
              className="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </Link>

          <button
            type="button"
            onClick={open}
            aria-haspopup="dialog"
            aria-expanded={isOpen}
            className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full border border-line-strong bg-surface px-3 py-1.5 text-[12.5px] text-ink transition-colors hover:border-ink sm:min-h-8"
          >
            <span className="flex flex-col gap-[3px]" aria-hidden>
              <span className="h-[1.5px] w-3.5 rounded-full bg-current" />
              <span className="h-[1.5px] w-3.5 rounded-full bg-current" />
              <span className="h-[1.5px] w-3.5 rounded-full bg-current" />
            </span>
            Topics
          </button>
        </div>
      </div>
    </header>
  );
}
