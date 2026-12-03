"use client";

import Link from "next/link";
import { useDrawer } from "./Drawer";
import { useAuth } from "@/lib/auth";
import { useProgress } from "@/lib/progress";

export function SiteHeader() {
  const { open } = useDrawer();
  const { user, storage, openLogin } = useAuth();
  const { solvedCount, totalCount } = useProgress();
  const percent = totalCount === 0 ? 0 : Math.round((solvedCount / totalCount) * 100);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-2 sm:gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-ink font-mono text-[10px] font-semibold tracking-tight text-paper transition-colors group-hover:bg-accent">
            IL
          </span>
          <span className="font-mono text-[14.5px] tracking-tight">ILCode</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-4">
          {user ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[11.5px] text-muted">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  storage === "memory" ? "bg-amber" : "bg-good"
                }`}
                aria-hidden
              />
              {user.username}
              {storage === "memory" ? (
                <span
                  className="rounded-full bg-amber-soft px-1.5 py-0.5 text-[9.5px] font-medium uppercase tracking-[0.08em] text-amber"
                  title="The backend has no persistent storage configured. Progress stays in this browser."
                >
                  no sync
                </span>
              ) : null}
            </span>
          ) : (
            <button
              type="button"
              onClick={openLogin}
              className="rounded-full px-2 py-1 text-[12.5px] text-muted transition-colors hover:text-ink"
            >
              Log in
            </button>
          )}

          <div className="hidden items-center gap-2.5 text-[12px] text-muted sm:flex">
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
            onClick={open}
            aria-haspopup="dialog"
            className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-3 py-1.5 text-[12.5px] text-ink transition-colors hover:border-ink"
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
