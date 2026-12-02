import type { Metadata } from "next";
import Link from "next/link";
import { ProjectCards } from "@/components/ProjectCards";
import { lessonsInModule } from "@/content";

export const metadata: Metadata = {
  title: "Projects — Vanilla.js",
  description:
    "Four small JavaScript apps built step by step: to-do list, quiz, weather and a calculator.",
};

const STEPS = [
  {
    title: "Core first",
    body: "Write the pure functions that hold the logic. No DOM, no side effects — the checks run these directly.",
  },
  {
    title: "Then render",
    body: "Turn the data into elements and wire up one event. Small render steps are easy to reason about.",
  },
  {
    title: "Then extend",
    body: "Add localStorage, a loading state, or keyboard support. The structure already has room for it.",
  },
];

export default function ProjectsPage() {
  const projects = lessonsInModule("projects");

  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20">
      <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Projects</p>
      <h1 className="mt-3 max-w-[26ch] text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[44px]">
        Build four things that work.
      </h1>
      <p className="mt-4 max-w-[60ch] text-[15px] leading-7 text-muted">
        Reading about arrays is not the same as shipping a to-do list. Each project
        is split into checkpoints with automatic checks, so you always know which
        part is solid before moving on.
      </p>

      <ProjectCards projects={projects} />

      <div className="mt-14 grid gap-6 border-t border-line pt-8 sm:grid-cols-3 sm:gap-10">
        {STEPS.map((step, index) => (
          <div key={step.title}>
            <p className="font-mono text-[11px] text-muted">
              {String(index + 1).padStart(2, "0")}
            </p>
            <h2 className="mt-2 text-[14.5px] font-semibold">{step.title}</h2>
            <p className="mt-1.5 text-[13px] leading-6 text-muted">{step.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-line bg-surface px-5 py-5">
        <p className="text-[13px] leading-6 text-muted">
          Finished all four? Rebuild one from an empty file without looking at the
          solution, then add a feature nobody asked for: undo, a timer, saving to
          localStorage. That last step is where the knowledge stops being a lesson
          and becomes yours.
        </p>
        <Link
          href="/#curriculum"
          className="mt-3 inline-block text-[12.5px] text-muted underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink"
        >
          Back to the curriculum
        </Link>
      </div>
    </div>
  );
}
