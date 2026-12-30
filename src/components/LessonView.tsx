"use client";

import Link from "next/link";
import { getTopic, lessonNeighbours, type Block } from "@/content";
import { useProgress } from "@/lib/progress";
import { Inline } from "./Inline";
import { CodeBlock } from "./CodeBlock";
import { Playground } from "./Playground";
import { ExerciseCard } from "./ExerciseCard";

function BlockView({ block }: { block: Block }) {
  switch (block.kind) {
    case "p":
      return (
        <p className="mt-5 text-[15px] leading-7 text-muted first:mt-0">
          <Inline text={block.text} />
        </p>
      );

    case "h":
      return (
        <h2 className="mt-10 text-[17px] font-semibold tracking-tight">
          {block.text}
        </h2>
      );

    case "code":
      return <CodeBlock code={block.code} caption={block.caption} lang={block.lang} />;

    case "list":
      return block.ordered ? (
        <ol className="mt-5 space-y-2.5">
          {block.items.map((item, index) => (
            <li key={index} className="flex gap-3 text-[14.5px] leading-7 text-muted">
              <span className="pt-0.5 font-mono text-[11px] text-muted">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>
                <Inline text={item} />
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <ul className="mt-5 space-y-2.5">
          {block.items.map((item, index) => (
            <li key={index} className="flex gap-3 text-[14.5px] leading-7 text-muted">
              <span
                aria-hidden
                className="mt-[11px] h-1 w-1 shrink-0 rounded-full bg-line-strong"
              />
              <span>
                <Inline text={item} />
              </span>
            </li>
          ))}
        </ul>
      );

    case "note": {
      const warn = block.tone === "warn";
      return (
        <aside
          className={`mt-5 rounded-r-xl border-l-2 px-4 py-3 ${
            warn ? "border-amber/50 bg-amber-soft/70" : "border-accent/40 bg-accent-soft/60"
          }`}
        >
          <p
            className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${
              warn ? "text-amber" : "text-accent"
            }`}
          >
            {warn ? "Watch out" : "Tip"}
          </p>
          <p className="mt-1 text-[13.5px] leading-6 text-ink/80">
            <Inline text={block.text} />
          </p>
        </aside>
      );
    }

    default:
      return null;
  }
}

export function LessonView({
  topicSlug,
  lessonSlug,
}: {
  topicSlug: string;
  lessonSlug: string;
}) {
  const { isLessonDone, solvedCount, totalCount } = useProgress();
  const topic = getTopic(topicSlug);
  const lesson = topic?.lessons.find((item) => item.slug === lessonSlug);

  if (!topic || !lesson) return null;

  const { previous, next } = lessonNeighbours(topic, lessonSlug);
  const currentModule = topic.modules.find((item) => item.id === lesson.module);
  const siblings = topic.lessons.filter((item) => item.module === lesson.module);
  const number = topic.lessons.findIndex((item) => item.slug === lesson.slug) + 1;
  const done = isLessonDone(lesson);
  const percent = totalCount === 0 ? 0 : Math.round((solvedCount / totalCount) * 100);
  const topicLang = topic.slug === "python" ? "py" : "js";

  const href = (slug: string) => `/topics/${topic.slug}/${slug}`;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 lg:py-14">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_232px] lg:gap-14">
        <article className="min-w-0 max-w-[704px]">
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted">
            <Link href="/" className="transition-colors hover:text-ink">
              Home
            </Link>
            <span aria-hidden>/</span>
            <Link
              href={`/topics/${topic.slug}`}
              className="uppercase tracking-[0.16em] transition-colors hover:text-ink"
            >
              {topic.name}
            </Link>
            <span aria-hidden>/</span>
            <span className="uppercase tracking-[0.16em]">
              {currentModule?.label ?? "Lesson"}
            </span>
            {lesson.module === "projects" ? (
              <span className="rounded-full bg-accent-soft px-2 py-0.5 font-medium normal-case tracking-normal text-accent">
                project
              </span>
            ) : null}
            {done ? (
              <span className="rounded-full bg-good-soft px-2 py-0.5 font-medium text-good">
                done
              </span>
            ) : null}
          </div>

          <h1 className="mt-4 text-[27px] font-semibold leading-[1.15] tracking-[-0.02em] sm:text-[34px]">
            {lesson.title}
          </h1>
          <p className="mt-3 text-[15px] leading-7 text-muted">{lesson.summary}</p>

          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted">
            <span>
              {lesson.module === "projects" ? "Project" : "Lesson"} {number} of{" "}
              {topic.lessons.length} in {topic.name}
            </span>
            <span aria-hidden>·</span>
            <span>{lesson.minutes} min</span>
            <span aria-hidden>·</span>
            <span>
              {lesson.exercises.length}{" "}
              {lesson.exercises.length === 1 ? "exercise" : "exercises"}
            </span>
          </div>

          <div className="mt-8">
            {lesson.blocks.map((block, index) => (
              <BlockView key={index} block={block} />
            ))}
          </div>

          {lesson.playground ? (
            <Playground
              code={lesson.playground.code}
              caption={lesson.playground.caption}
              lang={lesson.playground.lang ?? topicLang}
            />
          ) : null}

          {lesson.exercises.length > 0 ? (
            <div className="mt-14">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-3">
                <h2 className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                  Exercises
                </h2>
                <p className="text-[12px] text-muted">
                  Checked in your browser · hints and solutions included
                </p>
              </div>

              <div className="mt-5 space-y-6">
                {lesson.exercises.map((exercise, index) => (
                  <ExerciseCard
                    key={exercise.id}
                    exercise={exercise}
                    index={index}
                    defaultLang={topicLang}
                  />
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-12 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
            {previous ? (
              <Link
                href={href(previous.slug)}
                className="group rounded-xl border border-line px-4 py-3 transition-colors hover:border-line-strong"
              >
                <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Previous</p>
                <p className="mt-1 text-[13.5px] font-medium leading-snug transition-colors group-hover:text-accent">
                  {previous.title}
                </p>
              </Link>
            ) : (
              <span className="hidden sm:block" />
            )}
            {next ? (
              <Link
                href={href(next.slug)}
                className="group rounded-xl border border-line px-4 py-3 text-right transition-colors hover:border-line-strong"
              >
                <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Next</p>
                <p className="mt-1 text-[13.5px] font-medium leading-snug transition-colors group-hover:text-accent">
                  {next.title}
                </p>
              </Link>
            ) : null}
          </div>
        </article>

        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-8">
            <div className="rounded-xl border border-line bg-surface p-4">
              <div className="flex items-baseline justify-between">
                <p className="text-[10px] uppercase tracking-[0.18em] text-muted">
                  Your progress
                </p>
                <p className="font-mono text-[11px] text-muted">
                  {solvedCount}/{totalCount}
                </p>
              </div>
              <div
                className="mt-3 h-1 overflow-hidden rounded-full bg-line"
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
              </div>
              <p className="mt-3 text-[12px] leading-5 text-muted">
                {done
                  ? "Lesson complete. Every exercise is solved."
                  : "Solve every exercise to complete this lesson."}
              </p>
            </div>

            <div>
              <Link
                href={`/topics/${topic.slug}`}
                className="text-[10px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-ink"
              >
                {topic.name} syllabus
              </Link>
              <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-muted">
                {currentModule?.label}
              </p>
              <ul className="mt-2 space-y-0.5">
                {siblings.map((sibling) => {
                  const active = sibling.slug === lesson.slug;
                  return (
                    <li key={sibling.slug}>
                      <Link
                        href={href(sibling.slug)}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-start justify-between gap-2 rounded-md px-2 py-1.5 text-[12.5px] leading-5 transition-colors ${
                          active
                            ? "bg-ink/[0.06] font-medium text-ink"
                            : "text-muted hover:text-ink"
                        }`}
                      >
                        <span>{sibling.title}</span>
                        {isLessonDone(sibling) ? (
                          <span className="pt-0.5 text-[11px] text-good" aria-label="done">
                            ✓
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
