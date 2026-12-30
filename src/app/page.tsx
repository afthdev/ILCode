import Link from "next/link";
import { CourseStats } from "@/components/CourseStats";
import { OpenTopicsButton } from "@/components/OpenTopicsButton";
import { TopicCards } from "@/components/TopicCards";
import { courseStats } from "@/content";
import { highlight, highlightShell } from "@/lib/highlight";

const SAMPLE_JS = `const learner = "you";
let streak = 0;

function practice(topic) {
  streak += 1;
  return \`\${learner} → \${topic} (\${streak})\`;
}

practice("variables");`;

const GIT_LINES = ["git status", "git add .", 'git commit -m "first commit"'];

const STEPS = [
  {
    title: "Read the idea",
    body: "One concept at a time, with examples you can run instead of screenshots to trust.",
  },
  {
    title: "Type it yourself",
    body: "A real editor for JavaScript and Python, a terminal for Git commands. No multiple choice, no copying along.",
  },
  {
    title: "Check your work",
    body: "Checks run in your browser and name the exact expectation that failed — with hints and a solution beside it.",
  },
];

export default function LandingPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="dots pointer-events-none absolute inset-0 opacity-70" aria-hidden />
        <div
          className="pointer-events-none absolute -right-40 -top-40 h-[420px] w-[420px] rounded-full bg-accent-soft blur-3xl"
          aria-hidden
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:pb-24 lg:pt-24">
          <div className="rise min-w-0">
            <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-[11px] leading-snug text-muted">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
              <span>Welcome to ILCode · JavaScript, Python and Git, in one place</span>
            </p>

            <h1 className="mt-5 text-[38px] font-semibold leading-[1.04] tracking-[-0.035em] sm:text-[50px] lg:text-[52px]">
              Learn to code
              <br />
              by typing it{" "}
              <span className="relative whitespace-nowrap">
                yourself
                <span
                  className="absolute inset-x-0 -bottom-1 h-2 -skew-x-6 bg-accent-soft"
                  aria-hidden
                />
              </span>
              <span className="text-accent">.</span>
            </h1>

            <p className="mt-5 max-w-[48ch] text-[15px] leading-7 text-muted sm:text-base">
              Short lessons in JavaScript, Python and Git, with a live editor, a terminal
              and checks that tell you when it is right. No installs, no account —
              everything runs in this browser.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/topics/javascript"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[13.5px] font-medium text-paper transition-colors hover:bg-accent"
              >
                Start with JavaScript
                <span aria-hidden>→</span>
              </Link>
              <OpenTopicsButton className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-5 py-2.5 text-[13.5px] font-medium transition-colors hover:border-ink">
                Browse topics
              </OpenTopicsButton>
            </div>

            <CourseStats
              topics={courseStats.topics}
              lessons={courseStats.lessons}
              exercises={courseStats.exercises}
            />
          </div>

          <div className="rise relative min-w-0" style={{ animationDelay: "80ms" }}>
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-code shadow-[0_40px_80px_-45px_rgba(24,24,20,0.75)]">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                <div className="flex items-center gap-1.5" aria-hidden>
                  <span className="h-2 w-2 rounded-full bg-white/20" />
                  <span className="h-2 w-2 rounded-full bg-white/20" />
                  <span className="h-2 w-2 rounded-full bg-white/20" />
                </div>
                <span className="font-mono text-[11px] text-white/65">lesson-01.js</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/60">
                  JavaScript
                </span>
              </div>

              <pre className="editor-pre overflow-x-auto text-code-ink">
                <code dangerouslySetInnerHTML={{ __html: highlight(SAMPLE_JS) }} />
              </pre>
            </div>

            <div className="relative z-10 mx-3 -mt-5 overflow-hidden rounded-xl border border-white/10 bg-code p-4 font-mono text-[12px] leading-6 shadow-[0_30px_60px_-40px_rgba(24,24,20,0.8)] sm:mx-8">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-white/65">
                <span>terminal</span>
                <span>Git</span>
              </div>
              <div className="scroll-thin mt-2 space-y-0.5 overflow-x-auto">
                {GIT_LINES.map((line) => (
                  <p key={line} className="whitespace-nowrap text-[#d8d5c9]">
                    <span className="mr-2 text-[#a9c7a0]">$</span>
                    <span dangerouslySetInnerHTML={{ __html: highlightShell(line) }} />
                  </p>
                ))}
                <p className="whitespace-nowrap pt-1 text-white/65">
                  3 files changed, 12 insertions(+)
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2 px-1 text-[11px] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-good" aria-hidden />
              Sandboxed runner and terminal · progress stays on this device
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Topics</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Pick a topic. Start at lesson one.
            </h2>
            <p className="mt-2 max-w-[52ch] text-[14px] leading-6 text-muted">
              Each topic is a full path from zero to a working result. Finish the
              exercises and the topic marks itself complete.
            </p>
          </div>
          <OpenTopicsButton className="text-[13px] text-muted transition-colors hover:text-ink">
            Open the topic drawer →
          </OpenTopicsButton>
        </div>

        <TopicCards />

        <p className="mt-4 text-[12px] leading-6 text-muted">
          Git is taught as the command line only. GitHub is a hosting service built on
          top of Git — you do not need an account here.
        </p>
      </section>

      <section className="border-y border-line bg-surface/60">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-16">
          <div className="grid gap-8 sm:grid-cols-3 sm:gap-10">
            {STEPS.map((step, index) => (
              <div key={step.title} className="border-t border-line pt-4">
                <p className="font-mono text-[11px] text-muted">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h2 className="mt-2 text-[14.5px] font-semibold">{step.title}</h2>
                <p className="mt-1.5 text-[13px] leading-6 text-muted">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
        <div className="overflow-hidden rounded-3xl border border-transparent bg-code px-6 py-12 text-code-ink dark:border-white/10 sm:px-10 sm:py-14">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/65">
            Start now
          </p>
          <h2 className="mt-3 max-w-[26ch] text-[26px] font-semibold leading-tight tracking-tight sm:text-[34px]">
            Your first commit is four commands away.
          </h2>
          <p className="mt-3 max-w-[56ch] text-[14px] leading-6 text-white/70">
            Open a topic, write your first line, and let the checks answer. Come back
            whenever — this browser remembers where you stopped.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/topics/javascript"
              className="inline-flex items-center gap-2 rounded-full bg-code-ink px-5 py-2.5 text-[13.5px] font-medium text-code transition-colors hover:bg-white"
            >
              Start with JavaScript
              <span aria-hidden>→</span>
            </Link>
            <Link
              href="/topics/python"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-[13.5px] font-medium text-white/80 transition-colors hover:border-white/50 hover:text-white"
            >
              Start with Python
            </Link>
            <Link
              href="/topics/git"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-[13.5px] font-medium text-white/80 transition-colors hover:border-white/50 hover:text-white"
            >
              Start with Git
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
