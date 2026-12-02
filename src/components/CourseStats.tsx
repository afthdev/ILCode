"use client";

import { useProgress } from "@/lib/progress";

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-[0.18em] text-muted">{label}</dt>
      <dd className="mt-1 font-mono text-[15px] tracking-tight">{value}</dd>
    </div>
  );
}

export function CourseStats({
  topics,
  lessons,
  exercises,
}: {
  topics: number;
  lessons: number;
  exercises: number;
}) {
  const { solvedCount } = useProgress();

  return (
    <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5 sm:flex sm:flex-wrap sm:gap-x-9">
      <Stat value={String(topics).padStart(2, "0")} label="topics" />
      <Stat value={String(lessons).padStart(2, "0")} label="lessons" />
      <Stat
        value={`${solvedCount}/${exercises}`}
        label="exercises solved"
      />
      <Stat value="00" label="setup steps" />
    </dl>
  );
}
