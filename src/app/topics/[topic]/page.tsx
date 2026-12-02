import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TopicCurriculum } from "@/components/Curriculum";
import { OpenTopicsButton } from "@/components/OpenTopicsButton";
import { Inline } from "@/components/Inline";
import { getTopic, topicStats, topics } from "@/content";

type Props = { params: Promise<{ topic: string }> };

export function generateStaticParams() {
  return topics.map((topic) => ({ topic: topic.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topic: slug } = await params;
  const topic = getTopic(slug);
  if (!topic) return {};
  return {
    title: `${topic.name} — ILCode`,
    description: topic.tagline,
  };
}

export default async function TopicPage({ params }: Props) {
  const { topic: slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();

  const stats = topicStats(topic);

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted">
        <Link href="/" className="transition-colors hover:text-ink">
          Home
        </Link>
        <span aria-hidden>/</span>
        <OpenTopicsButton className="uppercase tracking-[0.16em] transition-colors hover:text-ink">
          Topics
        </OpenTopicsButton>
        <span aria-hidden>/</span>
        <span className="uppercase tracking-[0.16em] text-ink">{topic.name}</span>
        {topic.slug === "git" ? (
          <span className="rounded-full bg-accent-soft px-2 py-0.5 font-medium text-accent">
            CLI only
          </span>
        ) : null}
      </div>

      <header className="mt-5 max-w-[62ch]">
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
          {topic.kicker}
        </p>
        <h1 className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[44px]">
          {topic.name}
        </h1>
        <p className="mt-3 text-[15px] leading-7 text-muted">{topic.description}</p>

        <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted">
          <span className="font-mono">
            {stats.coreLessons} {stats.coreLessons === 1 ? "lesson" : "lessons"}
          </span>
          {stats.projects > 0 ? (
            <>
              <span aria-hidden>·</span>
              <span className="font-mono">{stats.projects} projects</span>
            </>
          ) : null}
          <span aria-hidden>·</span>
          <span className="font-mono">{stats.exercises} exercises</span>
          <span aria-hidden>·</span>
          <span className="font-mono">~{stats.minutes} min</span>
        </div>
      </header>

      {topic.note ? (
        <aside className="mt-7 max-w-[720px] rounded-r-xl border-l-2 border-accent/40 bg-accent-soft/60 px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
            Scope
          </p>
          <p className="mt-1 text-[13.5px] leading-6 text-ink/80">
            <Inline text={topic.note} />
          </p>
        </aside>
      ) : null}

      <div className="mt-12">
        <TopicCurriculum topicSlug={topic.slug} />
      </div>
    </div>
  );
}
