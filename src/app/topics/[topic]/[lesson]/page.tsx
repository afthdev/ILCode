import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonView } from "@/components/LessonView";
import { findLesson, getTopic, topics } from "@/content";

type Props = { params: Promise<{ topic: string; lesson: string }> };

export function generateStaticParams() {
  return topics.flatMap((topic) =>
    topic.lessons.map((lesson) => ({ topic: topic.slug, lesson: lesson.slug })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topic: topicSlug, lesson: lessonSlug } = await params;
  const lesson = findLesson(topicSlug, lessonSlug);
  if (!lesson) return {};
  return {
    title: `${lesson.title} — ILCode`,
    description: lesson.summary,
  };
}

export default async function LessonPage({ params }: Props) {
  const { topic: topicSlug, lesson: lessonSlug } = await params;
  const topic = getTopic(topicSlug);
  const lesson = findLesson(topicSlug, lessonSlug);
  if (!topic || !lesson) notFound();

  return <LessonView topicSlug={topic.slug} lessonSlug={lesson.slug} />;
}
