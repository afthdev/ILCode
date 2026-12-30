"use client";

import Link from "next/link";
import { getTopic, topicStats } from "@/content";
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

export function TopicCurriculum({ topicSlug }: { topicSlug: string }) {
  const { isLessonDone, solved } = useProgress();
  const topic = getTopic(topicSlug);

  if (!topic) return null;

  const stats = topicStats(topic);

  const solvedCount = topic.lessons.reduce(
    (total, lesson) =>
      total + lesson.exercises.filter((exercise) => solved[exercise.id]).length,
    0,
  );
  const percent =
    stats.exercises === 0 ? 0 : Math.round((solvedCount / stats.exercises) * 100);

  return (
    <section id="curriculum" className="scroll-mt-20">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
            The curriculum
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-[28px]">
            {stats.lessons} steps, in the order they make sense.
          </h2>
        </div>
        <div className="flex items-center gap-3 text-[12px] text-muted">
          <span className="font-mono">
            {solvedCount}/{stats.exercises}
          </span>
          <span
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${topic.name} progress`}
            className="h-1 w-24 overflow-hidden rounded-full bg-line"
          >
            <span
              className="block h-full rounded-full bg-accent transition-[width] duration-500"
              style={{ width: `${percent}%` }}
            />
          </span>
          <span>exercises solved</span>
        </div>
      </div>

      <div>
        {topic.modules.map((module, moduleIndex) => {
          const lessons = topic.lessons.filter((lesson) => lesson.module === module.id);
          if (lessons.length === 0) return null;

          const exerciseCount = lessons.reduce(
            (total, lesson) => total + lesson.exercises.length,
            0,
          );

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
                  {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"} ·{" "}
                  {exerciseCount} {exerciseCount === 1 ? "exercise" : "exercises"}
                </p>
              </div>

              <ol className="-my-1">
                {lessons.map((lesson) => {
                  const done = isLessonDone(lesson);
                  const index =
                    topic.lessons.findIndex((item) => item.slug === lesson.slug) + 1;

                  return (
                    <li key={lesson.slug}>
                      <Link
                        href={`/topics/${topic.slug}/${lesson.slug}`}
                        className="group flex items-start gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-surface sm:gap-4"
                      >
                        <span className="pt-0.5 font-mono text-[11px] text-muted">
                          {String(index).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="text-[14.5px] font-medium leading-snug transition-colors group-hover:text-accent">
                              {lesson.title}
                            </span>
                            {lesson.module === "projects" ? (
                              <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent">
                                project
                              </span>
                            ) : null}
                          </span>
                          <span className="mt-0.5 line-clamp-2 block text-[13px] text-muted sm:line-clamp-1">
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

      <p className="mt-6 text-[12px] text-muted">
        {stats.coreLessons} {stats.coreLessons === 1 ? "lesson" : "lessons"}
        {stats.projects > 0
          ? ` plus ${stats.projects} ${stats.projects === 1 ? "project" : "projects"}`
          : ""}
        , {stats.exercises} checked {stats.exercises === 1 ? "exercise" : "exercises"}.
        Every check runs in your browser.
      </p>
    </section>
  );
}
