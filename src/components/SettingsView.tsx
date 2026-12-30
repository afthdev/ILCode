"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { allLessons, topicStats, topics } from "@/content";
import { useAuth } from "@/lib/auth";
import { flushProgress, useProgress } from "@/lib/progress";
import { useTheme, type ThemePreference } from "@/lib/theme";

type SyncFeedback = {
  tone: "good" | "bad";
  text: string;
};

function ThemePreviewSwatch({ mode }: { mode: ThemePreference }) {
  if (mode === "light") {
    return (
      <div
        aria-hidden
        className="flex h-14 flex-col justify-between rounded-lg border border-[#e2dfd7] bg-[#f6f5f1] p-2.5"
      >
        <div className="flex items-center justify-between">
          <span className="h-2 w-8 rounded-full bg-[#1a1a18]" />
          <span className="h-2 w-2 rounded-full bg-[#4d6f5c]" />
        </div>
        <div className="space-y-1">
          <span className="block h-1.5 w-full rounded-full bg-[#e2dfd7]" />
          <span className="block h-1.5 w-2/3 rounded-full bg-[#d2cec4]" />
        </div>
      </div>
    );
  }

  if (mode === "dark") {
    return (
      <div
        aria-hidden
        className="flex h-14 flex-col justify-between rounded-lg border border-[#2b2b27] bg-[#141412] p-2.5"
      >
        <div className="flex items-center justify-between">
          <span className="h-2 w-8 rounded-full bg-[#eeece4]" />
          <span className="h-2 w-2 rounded-full bg-[#77a68b]" />
        </div>
        <div className="space-y-1">
          <span className="block h-1.5 w-full rounded-full bg-[#2b2b27]" />
          <span className="block h-1.5 w-2/3 rounded-full bg-[#3e3e38]" />
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden
      className="grid h-14 grid-cols-2 overflow-hidden rounded-lg border border-line"
    >
      <div className="flex flex-col justify-between bg-[#f6f5f1] p-2">
        <span className="h-2 w-5 rounded-full bg-[#1a1a18]" />
        <div className="space-y-1">
          <span className="block h-1.5 w-full rounded-full bg-[#e2dfd7]" />
          <span className="block h-1.5 w-3/4 rounded-full bg-[#4d6f5c]" />
        </div>
      </div>
      <div className="flex flex-col justify-between bg-[#141412] p-2">
        <span className="h-2 w-5 rounded-full bg-[#eeece4]" />
        <div className="space-y-1">
          <span className="block h-1.5 w-full rounded-full bg-[#2b2b27]" />
          <span className="block h-1.5 w-3/4 rounded-full bg-[#77a68b]" />
        </div>
      </div>
    </div>
  );
}

export function SettingsView() {
  const { user, storage, openLogin, logout } = useAuth();
  const { solved, solvedCount, totalCount, isLessonDone, reset } = useProgress();
  const { theme, resolvedTheme, systemTheme, setTheme } = useTheme();

  const [loggingOut, setLoggingOut] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<SyncFeedback | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const themeRadioRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const overallPercent =
    totalCount === 0 ? 0 : Math.round((solvedCount / totalCount) * 100);
  const completedLessons = allLessons.filter((lesson) => isLessonDone(lesson)).length;

  const topicBreakdown = topics.map((topic) => {
    const stats = topicStats(topic);
    const topicSolved = topic.lessons.reduce(
      (total, lesson) =>
        total + lesson.exercises.filter((exercise) => solved[exercise.id]).length,
      0,
    );
    const topicCompletedLessons = topic.lessons.filter((lesson) =>
      isLessonDone(lesson),
    ).length;
    const percent =
      stats.exercises === 0
        ? 0
        : Math.round((topicSolved / stats.exercises) * 100);
    const nextLesson =
      topic.lessons.find((lesson) => !isLessonDone(lesson)) ?? topic.lessons[0];

    return {
      topic,
      stats,
      topicSolved,
      topicCompletedLessons,
      percent,
      done: stats.exercises > 0 && topicSolved === stats.exercises,
      continueHref: nextLesson
        ? `/topics/${topic.slug}/${nextLesson.slug}`
        : `/topics/${topic.slug}`,
    };
  });

  const completedTopics = topicBreakdown.filter((item) => item.done).length;

  const themeOptions: {
    value: ThemePreference;
    label: string;
    description: string;
  }[] = [
    {
      value: "light",
      label: "Light",
      description: "Warm paper and dark ink",
    },
    {
      value: "dark",
      label: "Dark",
      description: "Warm charcoal for low light",
    },
    {
      value: "system",
      label: "System",
      description: `Matches device (${systemTheme === "dark" ? "Dark" : "Light"})`,
    },
  ];

  async function handleSyncNow() {
    setSyncing(true);
    setSyncFeedback(null);
    const ok = await flushProgress();
    setSyncing(false);
    setSyncFeedback(
      ok
        ? { tone: "good", text: "Progress synced with your account." }
        : {
            tone: "bad",
            text: "Could not reach the backend — your progress is still saved locally.",
          },
    );
  }

  async function handleLogout() {
    setLoggingOut(true);
    setSyncFeedback(null);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  }

  function handleExportProgress() {
    const solvedIds = Object.keys(solved).sort();
    const payload = {
      exportedAt: new Date().toISOString(),
      account: user?.username ?? null,
      solvedCount,
      totalCount,
      solved: solvedIds,
    };

    try {
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "ilcode-progress.json";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setExportMessage("Downloaded ilcode-progress.json");
      window.setTimeout(() => setExportMessage(null), 2600);
    } catch {
      setExportMessage("Unable to export progress in this browser.");
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted">
        <Link href="/" className="transition-colors hover:text-ink">
          Home
        </Link>
        <span aria-hidden>/</span>
        <span className="uppercase tracking-[0.16em] text-ink">Settings</span>
      </div>

      <header className="mt-5 max-w-[62ch]">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
          Preferences &amp; Account
        </p>
        <h1 className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[42px]">
          Settings
        </h1>
        <p className="mt-3 text-[15px] leading-7 text-muted">
          Choose your color theme, inspect your account and sync status, and manage
          your learning progress stored in this browser.
        </p>
      </header>

      <div className="mt-12 divide-y divide-line border-t border-line">
        {/* 01 · Account & Session */}
        <section className="grid gap-5 py-9 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-12">
          <div>
            <p className="font-mono text-[11px] text-muted">01</p>
            <h2 className="mt-1 text-[15px] font-semibold">Account</h2>
            <p className="mt-1 text-[13px] leading-6 text-muted">
              Sign in to keep solved exercises across browsers, or keep working
              locally as a guest.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            {user ? (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink font-mono text-[13px] font-semibold uppercase text-paper">
                      {user.username.slice(0, 2)}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-mono text-[15px] font-semibold text-ink">
                          {user.username}
                        </p>
                        <span className="rounded-full bg-good-soft px-2 py-0.5 text-[10.5px] font-medium text-good">
                          Signed in
                        </span>
                      </div>
                      <p className="mt-0.5 text-[12.5px] text-muted">
                        {storage === "memory"
                          ? "Backend storage not configured — local browser only"
                          : storage
                            ? `Syncing to backend (${storage})`
                            : "Syncing to ILCode backend"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSyncNow}
                      disabled={syncing || storage === "memory"}
                      className="rounded-lg border border-line-strong bg-paper px-3.5 py-2 text-[12.5px] font-medium text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {syncing ? "Syncing…" : "Sync now"}
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="rounded-lg bg-ink px-3.5 py-2 text-[12.5px] font-medium text-paper transition-colors hover:bg-accent disabled:opacity-60"
                    >
                      {loggingOut ? "Logging out…" : "Log out"}
                    </button>
                  </div>
                </div>

                {storage === "memory" ? (
                  <p className="mt-4 rounded-xl bg-amber-soft px-3.5 py-2.5 text-[12.5px] leading-5 text-amber">
                    The backend is running in memory-only mode without persistent
                    storage. Your solved exercises remain saved in this browser.
                  </p>
                ) : null}

                {syncFeedback ? (
                  <p
                    role="status"
                    className={`mt-4 rounded-xl px-3.5 py-2.5 text-[12.5px] ${
                      syncFeedback.tone === "good"
                        ? "bg-good-soft text-good"
                        : "bg-bad-soft text-bad"
                    }`}
                  >
                    {syncFeedback.text}
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line-strong bg-paper font-mono text-[13px] font-semibold text-muted">
                    G
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[15px] font-semibold text-ink">
                        Guest session
                      </p>
                      <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10.5px] font-medium text-accent">
                        This browser only
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12.5px] text-muted">
                      No account required. If you log in later, your guest progress
                      merges into your account.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={openLogin}
                  className="rounded-lg bg-ink px-4 py-2 text-[12.5px] font-medium text-paper transition-colors hover:bg-accent"
                >
                  Log in
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 02 · Appearance */}
        <section className="grid gap-5 py-9 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-12">
          <div>
            <p className="font-mono text-[11px] text-muted">02</p>
            <h2 className="mt-1 text-[15px] font-semibold">Appearance</h2>
            <p className="mt-1 text-[13px] leading-6 text-muted">
              Switch between light, dark, or match your operating system
              automatically.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-[13.5px] font-medium text-ink">Color theme</p>
              <p className="font-mono text-[11.5px] text-muted">
                Active: {resolvedTheme === "dark" ? "Dark" : "Light"}
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label="Color theme"
              className="mt-4 grid gap-3 sm:grid-cols-3"
            >
              {themeOptions.map((option, idx) => {
                const selected = theme === option.value;
                return (
                  <button
                    key={option.value}
                    ref={(el) => {
                      themeRadioRefs.current[idx] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setTheme(option.value)}
                    onKeyDown={(event) => {
                      if (
                        event.key !== "ArrowRight" &&
                        event.key !== "ArrowLeft" &&
                        event.key !== "ArrowDown" &&
                        event.key !== "ArrowUp"
                      ) {
                        return;
                      }
                      event.preventDefault();
                      const delta =
                        event.key === "ArrowRight" || event.key === "ArrowDown"
                          ? 1
                          : -1;
                      const nextIdx =
                        (idx + delta + themeOptions.length) % themeOptions.length;
                      setTheme(themeOptions[nextIdx].value);
                      themeRadioRefs.current[nextIdx]?.focus();
                    }}
                    className={`group rounded-xl border p-3 text-left transition-colors ${
                      selected
                        ? "border-accent bg-accent-soft/50"
                        : "border-line bg-paper/60 hover:border-line-strong hover:bg-paper"
                    }`}
                  >
                    <ThemePreviewSwatch mode={option.value} />
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-semibold text-ink">
                        {option.label}
                      </span>
                      <span
                        aria-hidden
                        className={`grid h-4 w-4 place-items-center rounded-full border text-[9px] transition-colors ${
                          selected
                            ? "border-accent bg-accent text-paper"
                            : "border-line-strong text-transparent"
                        }`}
                      >
                        ✓
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] leading-5 text-muted">
                      {option.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-[12px] text-muted">
              Theme preference is saved locally on this device and applies across
              lessons, dialogs, and HTML preview panes.
            </p>
          </div>
        </section>

        {/* 03 · Learning Progress */}
        <section className="grid gap-5 py-9 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-12">
          <div>
            <p className="font-mono text-[11px] text-muted">03</p>
            <h2 className="mt-1 text-[15px] font-semibold">Learning progress</h2>
            <p className="mt-1 text-[13px] leading-6 text-muted">
              A summary of your completed lessons and checked exercises across all
              topics.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.18em] text-muted">
                  Exercises solved
                </dt>
                <dd className="mt-1 font-mono text-[18px] font-semibold tracking-tight text-ink">
                  {solvedCount}/{totalCount}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.18em] text-muted">
                  Lessons done
                </dt>
                <dd className="mt-1 font-mono text-[18px] font-semibold tracking-tight text-ink">
                  {completedLessons}/{allLessons.length}
                </dd>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <dt className="text-[10px] uppercase tracking-[0.18em] text-muted">
                  Topics completed
                </dt>
                <dd className="mt-1 font-mono text-[18px] font-semibold tracking-tight text-ink">
                  {completedTopics}/{topics.length}
                </dd>
              </div>
            </dl>

            <div className="mt-5">
              <div className="flex items-center justify-between text-[11.5px] text-muted">
                <span>Overall completion</span>
                <span className="font-mono">{overallPercent}%</span>
              </div>
              <div
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={overallPercent}
                aria-label="Overall course progress"
              >
                <span
                  className="block h-full rounded-full bg-accent transition-[width] duration-500"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>
            </div>

            <div className="mt-6 divide-y divide-line border-t border-line">
              {topicBreakdown.map(
                ({
                  topic,
                  stats,
                  topicSolved,
                  topicCompletedLessons,
                  percent,
                  done,
                  continueHref,
                }) => (
                  <div
                    key={topic.slug}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/topics/${topic.slug}`}
                          className="text-[14px] font-semibold text-ink transition-colors hover:text-accent"
                        >
                          {topic.name}
                        </Link>
                        {done ? (
                          <span className="rounded-full bg-good-soft px-2 py-0.5 text-[10px] font-medium text-good">
                            Complete
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 font-mono text-[11.5px] text-muted">
                        {topicCompletedLessons}/{stats.lessons} lessons ·{" "}
                        {topicSolved}/{stats.exercises} exercises ({percent}%)
                      </p>
                      <div
                        role="progressbar"
                        aria-valuenow={percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${topic.name} progress`}
                        className="mt-2 h-1 max-w-xs overflow-hidden rounded-full bg-line"
                      >
                        <span
                          className="block h-full rounded-full bg-accent transition-[width] duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>

                    <Link
                      href={done ? `/topics/${topic.slug}` : continueHref}
                      className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-line-strong bg-paper px-3 py-1.5 text-[12px] font-medium text-ink transition-colors hover:border-ink sm:self-center"
                    >
                      {done
                        ? "Review"
                        : topicSolved > 0
                          ? "Continue"
                          : "Start"}
                      <span aria-hidden>→</span>
                    </Link>
                  </div>
                ),
              )}
            </div>
          </div>
        </section>

        {/* 04 · Browser Data & Storage */}
        <section className="grid gap-5 py-9 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-12">
          <div>
            <p className="font-mono text-[11px] text-muted">04</p>
            <h2 className="mt-1 text-[15px] font-semibold">Data &amp; storage</h2>
            <p className="mt-1 text-[13px] leading-6 text-muted">
              Export a backup of your solved exercises or reset your saved progress.
            </p>
          </div>

          <div className="space-y-4 rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[14px] font-medium text-ink">
                  Export progress
                </p>
                <p className="mt-0.5 text-[12.5px] text-muted">
                  Download a JSON list of your solved exercise IDs. No credentials
                  are included.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportProgress}
                className="rounded-lg border border-line-strong bg-paper px-3.5 py-2 text-[12.5px] font-medium text-ink transition-colors hover:border-ink"
              >
                Export JSON
              </button>
            </div>

            {exportMessage ? (
              <p role="status" className="text-[12px] text-good">
                {exportMessage}
              </p>
            ) : null}

            <div className="border-t border-line pt-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[14px] font-medium text-ink">
                    Reset progress
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-muted">
                    {user && storage !== "memory"
                      ? "Clears all solved exercises in this browser and syncs the reset to your account."
                      : "Clears all solved exercises saved in this browser."}
                  </p>
                </div>

                {!confirmReset ? (
                  <button
                    type="button"
                    disabled={solvedCount === 0}
                    onClick={() => setConfirmReset(true)}
                    className="rounded-lg border border-bad/40 bg-bad-soft px-3.5 py-2 text-[12.5px] font-medium text-bad transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Reset progress
                  </button>
                ) : null}
              </div>

              {confirmReset ? (
                <div className="pop mt-4 rounded-xl border border-bad/30 bg-bad-soft p-4">
                  <p className="text-[13px] font-medium text-bad">
                    Reset all {solvedCount} solved{" "}
                    {solvedCount === 1 ? "exercise" : "exercises"}?
                  </p>
                  <p className="mt-1 text-[12px] leading-5 text-ink/80">
                    This action cannot be undone.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        reset();
                        setConfirmReset(false);
                      }}
                      className="rounded-lg bg-bad px-3.5 py-1.5 text-[12px] font-medium text-white transition-opacity hover:opacity-90 dark:text-[#141413]"
                    >
                      Yes, reset everything
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-lg border border-line-strong bg-surface px-3.5 py-1.5 text-[12px] font-medium text-ink transition-colors hover:border-ink"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
