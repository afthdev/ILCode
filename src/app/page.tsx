import Link from "next/link";
import { CourseStats } from "@/components/CourseStats";
import { Curriculum } from "@/components/Curriculum";
import { ProjectCards } from "@/components/ProjectCards";
import { allLessons, courseStats, lessonsInModule } from "@/content";
import { highlightJs } from "@/lib/highlight";

const SAMPLE = `const learner = "you";
let streak = 0;

function practice(topic) {
  streak += 1;
  return \`\${learner} → \${topic} (\${streak})\`;
}

console.log(practice("variables"));
console.log(practice("closures"));`;

const FEATURES = [
  {
    title: "An editor on every page",
    body: "Write and run real JavaScript in a sandboxed runner. No terminal, no npm, no tab switching.",
  },
  {
    title: "Checks that explain",
    body: "Each exercise runs a handful of tests and tells you exactly which expectation failed — with hints and a solution when you need one.",
  },
  {
    title: "Progress that stays yours",
    body: "Solved exercises are saved in this browser only. No account, no tracking, no server.",
  },
];

export default function HomePage() {
  const first = allLessons[0];
  const projects = lessonsInModule("projects");
  const lessonTotal = allLessons.filter((lesson) => lesson.module !== "projects").length;

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="dots pointer-events-none absolute inset-0 opacity-70" aria-hidden />
        <div
          className="pointer-events-none absolute -right-40 -top-40 h-[420px] w-[420px] rounded-full bg-accent-soft blur-3xl"
          aria-hidden
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:pb-24 lg:pt-24">
          <div className="rise">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-[11px] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
              Zero to hero · everything runs in the browser
            </p>

            <h1 className="mt-5 text-[38px] font-semibold leading-[1.04] tracking-[-0.035em] sm:text-[52px] lg:text-[54px]">
              Learn JavaScript
              <br />
              by writing
              <span className="relative ml-2 whitespace-nowrap">
                JavaScript
                <span
                  className="absolute inset-x-0 -bottom-1 h-2 -skew-x-6 bg-accent-soft"
                  aria-hidden
                />
              </span>
              <span className="text-accent">.</span>
            </h1>

            <p className="mt-5 max-w-[46ch] text-[15px] leading-7 text-muted sm:text-base">
              {lessonTotal} short lessons and four small projects, each with a
              runnable editor and auto-checked exercises. Start at variables,
              finish with a working weather app.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={`/learn/${first.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[13.5px] font-medium text-paper transition-colors hover:bg-accent"
              >
                Start with lesson 01
                <span aria-hidden>→</span>
              </Link>
              <Link
                href="/#curriculum"
                className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-5 py-2.5 text-[13.5px] font-medium transition-colors hover:border-ink"
              >
                See the curriculum
              </Link>
            </div>

            <CourseStats
              lessons={lessonTotal}
              exercises={courseStats.exercises}
              projects={courseStats.projects}
            />
          </div>

          <div className="rise relative" style={{ animationDelay: "80ms" }}>
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-code shadow-[0_40px_80px_-45px_rgba(24,24,20,0.75)]">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                <div className="flex items-center gap-1.5" aria-hidden>
                  <span className="h-2 w-2 rounded-full bg-white/20" />
                  <span className="h-2 w-2 rounded-full bg-white/20" />
                  <span className="h-2 w-2 rounded-full bg-white/20" />
                </div>
                <span className="font-mono text-[11px] text-white/40">lesson-01.js</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/30">
                  run ▸
                </span>
              </div>

              <pre className="editor-pre overflow-x-auto text-code-ink">
                <code dangerouslySetInnerHTML={{ __html: highlightJs(SAMPLE) }} />
              </pre>

              <div className="border-t border-white/10 bg-black/20 px-4 py-3 font-mono text-[12px] leading-6">
                <p className="text-white/30">console</p>
                <p className="text-[#d8d5c9]">
                  <span className="mr-2 text-white/25">›</span>you → variables (1)
                </p>
                <p className="text-[#d8d5c9]">
                  <span className="mr-2 text-white/25">›</span>you → closures (2)
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2 px-1 text-[11px] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-good" aria-hidden />
              Sandboxed runner · works offline
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-3 sm:gap-10">
          {FEATURES.map((feature, index) => (
            <div key={feature.title} className="border-t border-line pt-4">
              <p className="font-mono text-[11px] text-muted">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h2 className="mt-2 text-[14.5px] font-semibold">{feature.title}</h2>
              <p className="mt-1.5 text-[13px] leading-6 text-muted">{feature.body}</p>
            </div>
          ))}
        </div>
      </section>

      <Curriculum />

      <section className="border-y border-line bg-surface/60">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Projects</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                Four apps you can actually use.
              </h2>
              <p className="mt-2 max-w-[52ch] text-[14px] leading-6 text-muted">
                Each project is split into small checkpoints, so you build it one
                verified step at a time.
              </p>
            </div>
            <Link
              href="/projects"
              className="text-[13px] text-muted transition-colors hover:text-ink"
            >
              All projects →
            </Link>
          </div>

          <ProjectCards projects={projects} />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
        <div className="overflow-hidden rounded-3xl bg-code px-6 py-12 text-code-ink sm:px-10 sm:py-14">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">
            Start now
          </p>
          <h2 className="mt-3 max-w-[24ch] text-[26px] font-semibold leading-tight tracking-tight sm:text-[34px]">
            Zero setup. All signal. Your progress stays on your machine.
          </h2>
          <p className="mt-3 max-w-[56ch] text-[14px] leading-6 text-white/55">
            Open lesson one, write your first line, and let the checks tell you when
            it is right. Come back whenever — the browser remembers where you stopped.
          </p>
          <Link
            href={`/learn/${first.slug}`}
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-paper px-5 py-2.5 text-[13.5px] font-medium text-ink transition-colors hover:bg-accent-soft"
          >
            Open lesson 01
            <span aria-hidden>→</span>
          </Link>
        </div>
      </section>
    </>
  );
}
