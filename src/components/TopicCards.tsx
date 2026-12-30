"use client";

import Link from "next/link";
import { topicStats, topics } from "@/content";
import { useProgress } from "@/lib/progress";

export function TopicCards() {
  const { solved } = useProgress();

  return (
    <div className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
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

        return (
          <Link
            key={topic.slug}
            href={`/topics/${topic.slug}`}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface p-6 transition-colors hover:border-line-strong"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute -right-2 -top-7 font-mono text-[100px] leading-none text-ink/[0.045]"
            >
              {String(index + 1).padStart(2, "0")}
            </span>

            <div className="relative flex items-center justify-between gap-3">
              <span className="text-[10px] uppercase tracking-[0.18em] text-muted">
                {topic.kicker}
              </span>
              {topic.slug === "git" ? (
                <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent">
                  Git CLI only
                </span>
              ) : (
                <span className="font-mono text-[10px] text-muted">
                  {stats.exercises} checks
                </span>
              )}
            </div>

            <h3 className="relative mt-12 text-2xl font-semibold tracking-tight transition-colors group-hover:text-accent sm:text-[28px]">
              {topic.name}
            </h3>
            <p className="relative mt-2 max-w-[40ch] text-[13.5px] leading-6 text-muted">
              {topic.tagline}
            </p>

            <div className="relative mt-auto pt-7">
              <div className="flex items-center justify-between text-[11px] text-muted">
                <span className="font-mono">
                  {stats.coreLessons} lessons
                  {stats.projects > 0 ? ` · ${stats.projects} projects` : ""}
                </span>
                <span className="font-mono">
                  {solvedCount}/{stats.exercises}
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${topic.name} progress`}
                className="mt-2 h-1 overflow-hidden rounded-full bg-line"
              >
                <span
                  className="block h-full rounded-full bg-accent transition-[width] duration-500"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <div className="mt-5 flex items-center justify-between text-[12px]">
                <span className="font-medium">Open {topic.name}</span>
                <span className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink">
                  →
                </span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
