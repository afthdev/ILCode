"use client";

import Link from "next/link";
import {
  MODULES,
  allLessons,
  lessonIndex,
  lessonsInModule,
  moduleStats,
} from "@/content";
import { useProgress } from "@/lib/progress";

function StatusDot({ done }: { done: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border text-[9px] transition-colors ${
        done
          ? "border-accent bg-accent text-paper"
          : "border-line-strong text-transparent group-hover:border-accent/60"
      }`}
    >
      ✓
    </span>
  );
}

export function Curriculum() {
  const { isLessonDone, solvedCount, totalCount, reset } = useProgress();
  const percent = totalCount === 0 ? 0 : Math.round((solvedCount / totalCount) * 100);
  const coreLessons = allLessons.filter((lesson) => lesson.module !== "projects").length;

  return (
    <section
      id="curriculum"
      className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:px-6 sm:py-20"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
            The curriculum
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            {coreLessons} lessons, in the order they make sense.
          </h2>
        </div>
        <div className="flex items-center gap-3 text-[12px] text-muted">
          <span className="font-mono">{`${solvedCount}/${totalCount}`}</span>
          <span className="h-1 w-24 overflow-hidden rounded-full bg-line">
            <span
              className="block h-full rounded-full bg-accent transition-[width] duration-500"
              style={{ width: `${percent}%` }}
            />
          </span>
          <span>exercises solved</span>
        </div>
      </div>

      <div className="mt-2">
        {MODULES.filter((module) => module.id !== "projects").map((module, moduleIndex) => {
          const lessons = lessonsInModule(module.id);
          const stats = moduleStats(module.id);

          return (
            <div
              key={module.id}
              className="grid gap-4 border-b border-line py-8 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-12"
            >
              <div className="lg:sticky lg:top-24 lg:self-start">
                <p className="font-mono text-[11px] text-muted">
                  {String(moduleIndex + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-1 text-[15px] font-semibold">{module.label}</h3>
                <p className="mt-1 text-[13px] leading-6 text-muted">{module.blurb}</p>
                <p className="mt-3 text-[11px] uppercase tracking-[0.14em] text-muted">
                  {stats.lessons} lessons · {stats.exercises} exercises
                </p>
              </div>

              <ol className="-my-1">
                {lessons.map((lesson) => {
                  const done = isLessonDone(lesson);
                  return (
                    <li key={lesson.slug}>
                      <Link
                        href={`/learn/${lesson.slug}`}
                        className="group flex items-start gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-surface sm:gap-4"
                      >
                        <span className="pt-0.5 font-mono text-[11px] text-muted">
                          {String(lessonIndex(lesson.slug) + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="text-[14.5px] font-medium leading-snug transition-colors group-hover:text-accent">
                              {lesson.title}
                            </span>
                          </span>
                          <span className="mt-0.5 line-clamp-1 block text-[13px] text-muted">
                            {lesson.summary}
                          </span>
                        </span>
                        <span className="hidden shrink-0 pt-0.5 text-[11px] text-muted sm:block">
                          {lesson.minutes} min
                        </span>
                        <span className="flex shrink-0 items-center gap-2 pt-0.5">
                          <StatusDot done={done} />
                          <span className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink">
                            →
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-[12px] text-muted">
        <p>
          {coreLessons} lessons plus {allLessons.length - coreLessons} projects. Every exercise
          is checked in your browser and saved to this browser only.
        </p>
        <button
          type="button"
          onClick={() => {
            if (window.confirm("Reset all saved progress in this browser?")) reset();
          }}
          className="underline decoration-line-strong underline-offset-4 transition-colors hover:text-bad"
        >
          Reset progress
        </button>
      </div>
    </section>
  );
}
