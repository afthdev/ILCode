import Link from "next/link";
import type { Lesson } from "@/content";

export function ProjectCards({ projects }: { projects: Lesson[] }) {
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2">
      {projects.map((project, index) => (
        <Link
          key={project.slug}
          href={`/learn/${project.slug}`}
          className="group relative overflow-hidden rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-line-strong"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute -right-1 -top-5 font-mono text-[76px] leading-none text-ink/[0.045]"
          >
            {String(index + 1).padStart(2, "0")}
          </span>

          <div className="relative flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-muted">
            <span>Project {String(index + 1).padStart(2, "0")}</span>
          </div>

          <h3 className="relative mt-7 text-[16.5px] font-semibold tracking-tight transition-colors group-hover:text-accent">
            {project.title.replace("Project: ", "")}
          </h3>
          <p className="relative mt-1.5 max-w-[42ch] text-[13px] leading-6 text-muted">
            {project.summary}
          </p>

          <div className="relative mt-5 flex items-center justify-between text-[11px] text-muted">
            <span className="font-mono">
              {project.exercises.length} checkpoints · {project.minutes} min
            </span>
            <span className="transition-transform group-hover:translate-x-0.5 group-hover:text-ink">
              →
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
