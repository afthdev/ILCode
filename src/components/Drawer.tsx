"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { topicStats, topics } from "@/content";
import { useProgress } from "@/lib/progress";
import { useAuth } from "@/lib/auth";

type DrawerValue = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
};

const DrawerContext = createContext<DrawerValue | null>(null);

export function DrawerProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  return (
    <DrawerContext.Provider value={{ isOpen, open, close }}>
      {children}
      <TopicsDrawer open={isOpen} onClose={close} />
    </DrawerContext.Provider>
  );
}

export function useDrawer(): DrawerValue {
  const context = useContext(DrawerContext);
  if (!context) throw new Error("useDrawer must be used inside DrawerProvider");
  return context;
}

function TopicsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const { solved, reset } = useProgress();
  const { user, storage, openLogin, logout } = useAuth();
  const [confirmingReset, setConfirmingReset] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  const handleClose = useCallback(() => {
    setConfirmingReset(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) {
      setConfirmingReset(false);
      return;
    }

    restoreRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      const prev = restoreRef.current;
      if (prev && prev.isConnected) {
        prev.focus();
      }
    };
  }, [open, handleClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close topics"
        onClick={handleClose}
        className="drawer-backdrop absolute inset-0 h-full w-full cursor-default bg-black/35 backdrop-blur-[2px] dark:bg-black/60"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Topics"
        className="drawer-panel absolute inset-y-0 left-0 flex w-[86%] max-w-[348px] flex-col border-r border-line bg-paper pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] shadow-[24px_0_60px_-40px_rgba(20,20,18,0.6)]"
      >
        <div className="flex items-center justify-between border-b border-line px-4 py-4">
          <Link href="/" onClick={handleClose} className="flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-ink font-mono text-[10px] font-semibold tracking-tight text-paper">
              IL
            </span>
            <span className="font-mono text-[15px] tracking-tight">ILCode</span>
          </Link>
          <button
            ref={closeRef}
            type="button"
            onClick={handleClose}
            aria-label="Close topics"
            className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-ink sm:h-8 sm:w-8"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          <p className="px-2 text-[10px] uppercase tracking-[0.2em] text-muted">Topics</p>

          <nav className="mt-2 space-y-1">
            {topics.map((topic, index) => {
              const stats = topicStats(topic);
              const solvedCount = topic.lessons.reduce(
                (total, lesson) =>
                  total + lesson.exercises.filter((exercise) => solved[exercise.id]).length,
                0,
              );
              const percent =
                stats.exercises === 0
                  ? 0
                  : Math.round((solvedCount / stats.exercises) * 100);
              const active = pathname.startsWith(`/topics/${topic.slug}`);

              return (
                <Link
                  key={topic.slug}
                  href={`/topics/${topic.slug}`}
                  onClick={handleClose}
                  aria-current={active ? "page" : undefined}
                  className={`group block rounded-xl border px-3 py-3 transition-colors ${
                    active
                      ? "border-line-strong bg-surface"
                      : "border-transparent hover:border-line hover:bg-surface"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-[10px] text-muted">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-[14.5px] font-semibold">{topic.name}</span>
                    </div>
                    <span className="font-mono text-[10px] text-muted">
                      {solvedCount}/{stats.exercises}
                    </span>
                  </div>
                  <p className="mt-1 pl-6 text-[12px] leading-5 text-muted">
                    {topic.tagline}
                  </p>
                  <div
                    role="progressbar"
                    aria-valuenow={percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${topic.name} progress`}
                    className="mt-2 ml-6 h-1 overflow-hidden rounded-full bg-line"
                  >
                    <span
                      className="block h-full rounded-full bg-accent transition-[width] duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 border-t border-line px-2 pt-4">
            <Link
              href="/settings"
              onClick={handleClose}
              aria-current={pathname === "/settings" ? "page" : undefined}
              className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-[13px] font-medium transition-colors ${
                pathname === "/settings"
                  ? "border-line-strong bg-surface text-ink"
                  : "border-line bg-surface/60 text-ink hover:border-line-strong hover:bg-surface"
              }`}
            >
              <span>Settings &amp; appearance</span>
              <span className="text-muted" aria-hidden>
                →
              </span>
            </Link>

            <p className="mt-4 text-[12px] leading-5 text-muted">
              More topics are on the way.{" "}
              {user
                ? storage === "memory"
                  ? "Progress stays in this browser until backend storage is configured."
                  : "Progress syncs to your account."
                : "Progress is saved in this browser only."}
            </p>
            {confirmingReset ? (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                <span className="text-muted">Reset all saved progress?</span>
                <button
                  type="button"
                  onClick={() => {
                    reset();
                    setConfirmingReset(false);
                  }}
                  className="rounded-md bg-bad-soft px-2 py-0.5 font-medium text-bad transition-opacity hover:opacity-85"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="text-muted underline decoration-line-strong underline-offset-4 hover:text-ink"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="mt-3 text-[11px] text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-bad"
              >
                Reset progress
              </button>
            )}
          </div>

          <div className="mt-4 space-y-4 border-t border-line px-2 pt-4">
            {user ? (
              <div>
                <p className="text-[11.5px] text-muted">
                  Signed in as{" "}
                  <span className="font-medium text-ink">{user.username}</span>
                </p>
                <p
                  className={`mt-1 text-[11px] leading-5 ${
                    storage === "memory" ? "text-amber" : "text-muted"
                  }`}
                >
                  {storage === "memory"
                    ? "Backend storage is not configured — progress stays in this browser."
                    : "Progress syncs to the backend."}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    void logout();
                    handleClose();
                  }}
                  className="mt-2 text-[11px] text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink"
                >
                  Log out
                </button>
              </div>
            ) : (
              <div>
                <p className="text-[11.5px] leading-5 text-muted">
                  Progress is saved in this browser only.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    openLogin();
                  }}
                  className="mt-2 text-[11px] text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent"
                >
                  Log in to keep it with your account
                </button>
              </div>
            )}

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                Git topic
              </p>
              <p className="mt-1 text-[11px] leading-5 text-muted">
                Command line only — no GitHub account needed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
