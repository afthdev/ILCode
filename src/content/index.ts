import type { Lesson, ModuleId } from "./types";
import { basicsLessons } from "./basics";
import { dataLessons } from "./functions";
import { browserLessons } from "./browser";
import { advancedLessons } from "./advanced";
import { asyncLessons } from "./async";
import { projectLessons } from "./projects";

export * from "./types";

export const allLessons: Lesson[] = [
  ...basicsLessons,
  ...dataLessons,
  ...browserLessons,
  ...advancedLessons,
  ...asyncLessons,
  ...projectLessons,
];

export const allExercises = allLessons.flatMap((lesson) => lesson.exercises);

export function getLesson(slug: string): Lesson | undefined {
  return allLessons.find((lesson) => lesson.slug === slug);
}

export function lessonsInModule(moduleId: ModuleId): Lesson[] {
  return allLessons.filter((lesson) => lesson.module === moduleId);
}

export function lessonIndex(slug: string): number {
  return allLessons.findIndex((lesson) => lesson.slug === slug);
}

export function neighbours(slug: string): {
  previous?: Lesson;
  next?: Lesson;
} {
  const index = lessonIndex(slug);
  if (index === -1) return {};
  return {
    previous: allLessons[index - 1],
    next: allLessons[index + 1],
  };
}

export function moduleStats(moduleId: ModuleId) {
  const lessons = lessonsInModule(moduleId);
  return {
    lessons: lessons.length,
    exercises: lessons.reduce((total, lesson) => total + lesson.exercises.length, 0),
    minutes: lessons.reduce((total, lesson) => total + lesson.minutes, 0),
  };
}

export const courseStats = {
  lessons: allLessons.length,
  exercises: allExercises.length,
  projects: lessonsInModule("projects").length,
  minutes: allLessons.reduce((total, lesson) => total + lesson.minutes, 0),
};
